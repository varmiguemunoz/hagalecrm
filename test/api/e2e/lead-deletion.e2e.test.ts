import { leadSchema, webhookKeySchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ACTIVITY_MODEL } from '@/modules/activities/schemas/activity.schema'
import { INTAKE_EVENT_MODEL } from '@/modules/intake/schemas/intake-event.schema'
import { LEAD_MODEL } from '@/modules/leads/schemas/lead.schema'
import { NOTIFICATION_MODEL } from '@/modules/notifications/schemas/notification.schema'
import type { Organization } from '@/modules/workspaces'
import { PipelineSeedService } from '@/modules/pipelines'
import { toObjectId } from '@/core/database/object-id'
import { authHeader } from '@test/support/fake-auth'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Deleting a lead', () => {
  let app: INestApplication
  let crm: Organization
  let intakeKey: string

  const as = (userId: string) => ({
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })
  const countOf = (model: string, filter: object) =>
    app.get<Model<unknown>>(getModelToken(model)).countDocuments({ crmId: toObjectId(crm.id), ...filter })
  const everythingOf = async (leadId: string) => ({
    lead: await countOf(LEAD_MODEL, { _id: toObjectId(leadId) }),
    activities: await countOf(ACTIVITY_MODEL, { leadId: toObjectId(leadId) }),
    notices: await countOf(NOTIFICATION_MODEL, { link: `/crm/${crm.id}/leads/${leadId}` }),
    intakeEvents: await countOf(INTAKE_EVENT_MODEL, { leadId: toObjectId(leadId) }),
  })
  const receiveLead = async (nombre: string, telefono: string) => {
    const response = await request(app.getHttpServer()).post(`/intake/${intakeKey}`).send({ nombre, telefono }).expect(201)
    const leadId: string = response.body.leadId
    const path = `/crms/${crm.id}/leads/${leadId}/activities`
    await as('pedro').post(path, { type: 'note', title: null, body: 'Quiere cotización' }).expect(201)
    const task = { type: 'task', title: 'Revisar contrato', body: null, dueAt: '2026-12-19T14:00:00.000Z', assigneeId: 'pedro' }
    await as('pedro').post(path, task).expect(201)
    await drainOutbox(app)
    return leadId
  }

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    for (const user of ['marta', 'pedro']) await request(app.getHttpServer()).get('/me').set(authHeader(user)).expect(200)
    intakeKey = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body).key
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('keeps everything of a discarded lead', async () => {
    const leadId = await receiveLead('Camila', '3001112233')

    const discarded = leadSchema.parse(
      (await as('marta').post(`/crms/${crm.id}/leads/${leadId}/discard`, { category: 'spam', reason: null }).expect(200)).body,
    )
    await drainOutbox(app)

    expect(discarded.status).toBe('discarded')
    expect(await everythingOf(leadId)).toEqual({ lead: 1, activities: 4, notices: 2, intakeEvents: 1 })
  })

  it('deletes the lead with its activity, notices and intake events, and keeps the other leads', async () => {
    const keptId = await receiveLead('Valentina', '3004445566')
    const doomedId = await receiveLead('Andrés', '3007778899')
    await as('marta').post(`/crms/${crm.id}/leads/${doomedId}/discard`, { category: 'spam', reason: null }).expect(200)

    await as('marta').delete(`/crms/${crm.id}/leads/${doomedId}`).expect(204)
    await drainOutbox(app)

    expect(await everythingOf(doomedId)).toEqual({ lead: 0, activities: 0, notices: 0, intakeEvents: 0 })
    expect(await everythingOf(keptId)).toEqual({ lead: 1, activities: 3, notices: 2, intakeEvents: 1 })
  })
})
