import { apiErrorSchema, meSchema, placeBlocks, webhookKeySchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AUDIT_ENTRY_MODEL } from '@/core/audit/audit-entry.schema'
import { toObjectId } from '@/core/database/object-id'
import { ACTIVITY_MODEL } from '@/modules/activities/schemas/activity.schema'
import { DASHBOARD_LAYOUT_MODEL } from '@/modules/dashboards/schemas/dashboard-layout.schema'
import { INTAKE_EVENT_MODEL } from '@/modules/intake/schemas/intake-event.schema'
import { INTEGRATION_MODEL } from '@/modules/intake/schemas/integration.schema'
import { LEAD_MODEL } from '@/modules/leads/schemas/lead.schema'
import { NOTIFICATION_SETTINGS_MODEL } from '@/modules/notifications/schemas/notification-settings.schema'
import { NOTIFICATION_MODEL } from '@/modules/notifications/schemas/notification.schema'
import { PipelineSeedService } from '@/modules/pipelines'
import { STAGE_MODEL } from '@/modules/pipelines/schemas/stage.schema'
import { INVITATION_MODEL } from '@/modules/team/schemas/invitation.schema'
import type { Organization } from '@/modules/workspaces'
import { MEMBERSHIP_MODEL } from '@/modules/workspaces/schemas/membership.schema'
import { ORGANIZATION_MODEL } from '@/modules/workspaces/schemas/organization.schema'
import { EmailSender } from '@/core/email/email-sender'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const CRM_COLLECTIONS = [
  LEAD_MODEL,
  ACTIVITY_MODEL,
  STAGE_MODEL,
  INTAKE_EVENT_MODEL,
  INTEGRATION_MODEL,
  DASHBOARD_LAYOUT_MODEL,
  NOTIFICATION_MODEL,
  NOTIFICATION_SETTINGS_MODEL,
]

describe('Deleting a CRM', () => {
  let app: INestApplication
  let agency: Organization
  let clientCrm: Organization
  let workshop: Organization
  let bakery: Organization
  const emails = new InMemoryEmailSender()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })
  const modelOf = (name: string) => app.get<Model<unknown>>(getModelToken(name))
  const crmDataOf = async (crmId: string) => {
    const counts: Record<string, number> = {}
    for (const name of CRM_COLLECTIONS) counts[name] = await modelOf(name).countDocuments({ crmId: toObjectId(crmId) })
    counts[MEMBERSHIP_MODEL] = await modelOf(MEMBERSHIP_MODEL).countDocuments({ organizationId: toObjectId(crmId) })
    counts[INVITATION_MODEL] = await modelOf(INVITATION_MODEL).countDocuments({ organizationId: toObjectId(crmId) })
    counts[ORGANIZATION_MODEL] = await modelOf(ORGANIZATION_MODEL).countDocuments({ _id: toObjectId(crmId) })
    return counts
  }
  const fillCrm = async (crm: Organization, adminId: string) => {
    await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await as(adminId).get('/me').expect(200)
    const key = webhookKeySchema.parse((await as(adminId).post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body).key
    const received = await request(app.getHttpServer())
      .post(`/intake/${key}`)
      .send({ nombre: 'Camila', telefono: '3001112233' })
      .expect(201)
    await as(adminId)
      .post(`/crms/${crm.id}/leads/${received.body.leadId}/activities`, { type: 'note', title: null, body: 'Llamar' })
      .expect(201)
    await as(adminId).put(`/crms/${crm.id}/notification-settings`, { newLeadRecipients: null, weeklyReportRecipients: null }).expect(200)
    await as(adminId)
      .put(`/crms/${crm.id}/dashboard-layout`, { blocks: placeBlocks([{ id: 'won', kind: 'leads_won' }]) })
      .expect(200)
    await as(adminId)
      .post(`/crms/${crm.id}/team/invitations`, { email: `new@${crm.id}.example.com`, role: 'seller', language: 'es' })
      .expect(201)
    await drainOutbox(app)
  }

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EmailSender).useValue(emails))
    const create = workspaceFactory(app)
    agency = await create.agency('Agencia Faro')
    clientCrm = await create.crm('Clínica Sonrisa', agency.id)
    workshop = await create.crm('Taller Ruiz', null)
    bakery = await create.crm('Panadería Sol', null)
    await create.member('ana', agency.id, 'owner')
    await create.member('carla', clientCrm.id, 'admin')
    await create.member('tom', workshop.id, 'admin')
    await create.member('sol', workshop.id, 'seller')
    await create.member('olga', bakery.id, 'admin')
    await fillCrm(workshop, 'tom')
    await fillCrm(bakery, 'olga')
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('lets only admins delete a CRM of their own', async () => {
    await as('sol').delete(`/crms/${workshop.id}`).expect(403)
    await as('olga').delete(`/crms/${workshop.id}`).expect(403)
  })

  it('lets only the agency delete a client CRM, never the client admin', async () => {
    const refused = apiErrorSchema.parse((await as('carla').delete(`/crms/${clientCrm.id}`).expect(403)).body)

    expect(refused.reason).toBe('agency_only')
    await as('ana').delete(`/crms/${clientCrm.id}`).expect(204)
    await as('ana').get(`/crms/${clientCrm.id}`).expect(403)
  })

  it('deletes everything of the CRM and its team access, and keeps the accounts and the other CRMs', async () => {
    const bakeryBefore = await crmDataOf(bakery.id)

    await as('tom').delete(`/crms/${workshop.id}`).expect(204)
    await drainOutbox(app)

    expect(Object.values(await crmDataOf(workshop.id)).every((count) => count === 0)).toBe(true)
    expect(await crmDataOf(bakery.id)).toEqual(bakeryBefore)
    expect(bakeryBefore[LEAD_MODEL]).toBe(1)
    await as('tom').get(`/crms/${workshop.id}`).expect(403)
    const me = meSchema.parse((await as('tom').get('/me').expect(200)).body)
    expect(me.memberships).toEqual([])
    expect(me.lastContext).toBeNull()
  })

  it('stops taking webhook leads as soon as the CRM is deleted, before the cleanup runs', async () => {
    const key = webhookKeySchema.parse((await as('olga').post(`/crms/${bakery.id}/integrations/webhook/key`).expect(201)).body).key

    await as('olga').delete(`/crms/${bakery.id}`).expect(204)
    await request(app.getHttpServer()).post(`/intake/${key}`).send({ nombre: 'Tarde', telefono: '3009990000' }).expect(404)
    await drainOutbox(app)

    expect(await modelOf(LEAD_MODEL).countDocuments({ crmId: toObjectId(bakery.id) })).toBe(0)
  })

  it('never emails an invitation of a CRM deleted before the email went out', async () => {
    const create = workspaceFactory(app)
    const studio = await create.crm('Estudio Luz', null)
    await create.member('lia', studio.id, 'admin')
    await as('lia').get('/me').expect(200)

    await as('lia').post(`/crms/${studio.id}/team/invitations`, { email: 'late@example.com', role: 'seller', language: 'es' }).expect(201)
    await as('lia').delete(`/crms/${studio.id}`).expect(204)
    await drainOutbox(app)

    expect(emails.sent.filter((email) => email.to === 'late@example.com')).toEqual([])
  })

  it('keeps who deleted the CRM in the audit log', async () => {
    const entry = await modelOf(AUDIT_ENTRY_MODEL).findOne({ action: 'crm.deleted', entityId: workshop.id }).lean()

    expect(entry).toMatchObject({ actorId: 'tom', changes: { name: 'Taller Ruiz' } })
  })
})
