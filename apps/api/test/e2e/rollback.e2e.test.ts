import { stageListSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { ActivityLeadTimeline } from '@/modules/leads/infrastructure/activity-lead-timeline'
import { LEAD_TIMELINE, type LeadTimelineEntry } from '@/modules/leads/domain/lead-timeline'
import { LEAD_MODEL } from '@/modules/leads/infrastructure/persistence/lead.schema'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { AUDIT_LOG, type AuditEntry } from '@/shared/domain/audit-log'
import { EMAIL_SENDER } from '@/shared/domain/email-sender'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { AUDIT_ENTRY_MODEL } from '@/shared/infrastructure/audit/audit-entry.schema'
import { OUTBOX_EVENT_MODEL } from '@/shared/infrastructure/outbox/outbox-event.schema'
import { MongoAuditLog } from '@/shared/infrastructure/audit/mongo-audit-log'
import { authHeader } from '@test/support/fake-auth'
import { Breaker } from '@test/support/breaker'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

type Stage = { id: string; name: string; category: string }

const leadNamed = (name: string) => ({
  name,
  company: null,
  phone: null,
  email: `${name.replaceAll(' ', '.').toLowerCase()}@example.com`,
  city: null,
  source: null,
  campaign: null,
  valueCents: null,
  currency: 'USD',
  ownerId: null,
  attributes: {},
})

describe('Rollback when a write fails half way', () => {
  let app: INestApplication
  let crm: Organization
  let stages: Stage[]
  let leads: Model<{ name: string; stageId: unknown }>
  let auditEntries: Model<{ action: string }>
  let outboxEvents: Model<{ type: string }>
  const emails = new InMemoryEmailSender()
  const timelineBreaker = new Breaker()
  const auditBreaker = new Breaker()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })

  const loadStages = async () => stageListSchema.parse((await as('marta').get(`/crms/${crm.id}/stages`).expect(200)).body).stages
  const stageOf = (category: string) => stages.find((stage) => stage.category === category)?.id ?? ''
  const auditCount = (action: string) => auditEntries.countDocuments({ organizationId: toObjectId(crm.id), action })
  const leadsNamed = (name: string) => leads.countDocuments({ crmId: toObjectId(crm.id), name })
  const stageOfLead = async (leadId: string) =>
    String((await leads.findOne({ crmId: toObjectId(crm.id), _id: toObjectId(leadId) }).lean())?.stageId)
  const createLead = async (name: string) =>
    (await as('marta').post(`/crms/${crm.id}/leads`, leadNamed(name)).expect(201)).body as { id: string }

  beforeAll(async () => {
    app = await createTestApp((builder) =>
      builder
        .overrideProvider(EMAIL_SENDER)
        .useValue(emails)
        .overrideProvider(LEAD_TIMELINE)
        .useFactory({
          inject: [ACTIVITY_REPOSITORY],
          factory: (activities: ActivityRepository) => {
            const timeline = new ActivityLeadTimeline(activities)
            return {
              record: async (entry: LeadTimelineEntry) => {
                timelineBreaker.check()
                await timeline.record(entry)
              },
            }
          },
        })
        .overrideProvider(AUDIT_LOG)
        .useFactory({
          inject: [getModelToken(AUDIT_ENTRY_MODEL)],
          factory: (model: ConstructorParameters<typeof MongoAuditLog>[0]) => {
            const auditLog = new MongoAuditLog(model)
            return {
              record: async (entry: AuditEntry) => {
                auditBreaker.check()
                await auditLog.record(entry)
              },
            }
          },
        }),
    )
    crm = await workspaceFactory(app).crm('Clínica Rollback', null)
    await workspaceFactory(app).member('marta', crm.id, 'admin')
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'generic', language: 'es' })
    await as('marta').get('/me').expect(200)
    stages = await loadStages()
    leads = app.get(getModelToken(LEAD_MODEL))
    auditEntries = app.get(getModelToken(AUDIT_ENTRY_MODEL))
    outboxEvents = app.get(getModelToken(OUTBOX_EVENT_MODEL))
  })

  afterEach(() => {
    timelineBreaker.fix()
    auditBreaker.fix()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('leaves no lead and no audit entry when the timeline fails', async () => {
    const auditBefore = await auditCount('lead.created')
    timelineBreaker.break()

    await as('marta').post(`/crms/${crm.id}/leads`, leadNamed('Lead fantasma')).expect(500)

    expect(await leadsNamed('Lead fantasma')).toBe(0)
    expect(await auditCount('lead.created')).toBe(auditBefore)
  })

  it('keeps the lead in its stage when a move fails', async () => {
    const lead = await createLead('Lead quieto')
    timelineBreaker.break()

    await as('marta')
      .post(`/crms/${crm.id}/leads/${lead.id}/move`, { stageId: stageOf('qualified') })
      .expect(500)

    expect(await stageOfLead(lead.id)).toBe(stages[0]?.id)
    expect(await auditCount('lead.moved')).toBe(0)
  })

  it('keeps the old stages and their leads when saving the stages fails', async () => {
    const lead = await createLead('Lead en contacto')
    await as('marta')
      .post(`/crms/${crm.id}/leads/${lead.id}/move`, { stageId: stageOf('contacted') })
      .expect(200)
    const withoutContacted = stages
      .filter((stage) => stage.category !== 'contacted')
      .map(({ id, name, category }) => ({ id, name: `${name} v2`, category }))
    auditBreaker.break()

    await as('marta').put(`/crms/${crm.id}/stages`, { stages: withoutContacted }).expect(500)

    expect(await loadStages()).toEqual(stages)
    expect(await stageOfLead(lead.id)).toBe(stageOf('contacted'))
  })

  it('sends no invitation when saving it fails half way', async () => {
    auditBreaker.break()

    await as('marta').post(`/crms/${crm.id}/team/invitations`, { email: 'zoe@example.com', role: 'seller', language: 'es' }).expect(500)
    await drainOutbox(app)

    expect(await outboxEvents.countDocuments({ type: 'invitation.sent' })).toBe(0)
    expect(emails.sent).toEqual([])
  })
})
