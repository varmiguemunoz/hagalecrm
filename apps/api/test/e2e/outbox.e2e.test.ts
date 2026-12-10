import { notificationPageSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { type Email, EMAIL_SENDER } from '@/shared/domain/email-sender'
import { OutboxHandlers } from '@/shared/application/outbox-processor'
import { MAX_OUTBOX_ATTEMPTS } from '@/shared/domain/event-outbox'
import { NOTIFICATION_MODEL } from '@/modules/notifications/infrastructure/persistence/notification.schemas'
import { OUTBOX_EVENT_MODEL, type OutboxEventDocument } from '@/shared/infrastructure/outbox/outbox-event.schema'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { Breaker } from '@test/support/breaker'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const newLead = {
  name: 'Valentina Rojas',
  company: null,
  phone: '3001234567',
  email: null,
  city: null,
  source: null,
  campaign: null,
  valueCents: null,
  currency: 'USD',
  ownerId: null,
  attributes: {},
}

describe('Outbox', () => {
  let app: INestApplication
  let crm: Organization
  let outboxEvents: Model<OutboxEventDocument>
  const emails = new InMemoryEmailSender()
  const emailBreaker = new Breaker()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
  })
  const notificationsOf = async (userId: string) =>
    notificationPageSchema.parse((await as(userId).get('/notifications').expect(200)).body).items
  const eventsOfType = (type: string) => outboxEvents.find({ type }).lean<OutboxEventDocument[]>()

  beforeAll(async () => {
    const sender = {
      send: async (email: Email) => {
        emailBreaker.check()
        await emails.send(email)
      },
    }
    app = await createTestApp((builder) => builder.overrideProvider(EMAIL_SENDER).useValue(sender))
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Outbox', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    for (const user of ['marta', 'pedro']) await as(user).get('/me').expect(200)
    outboxEvents = app.get(getModelToken(OUTBOX_EVENT_MODEL))
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('saves the notice with the lead and sends it later', async () => {
    await as('pedro').post(`/crms/${crm.id}/leads`, newLead).expect(201)

    const [pending] = await eventsOfType('lead.created')
    expect(pending).toMatchObject({ status: 'pending', attempts: 0, payload: { leadName: 'Valentina Rojas' } })
    expect(await notificationsOf('marta')).toEqual([])

    expect(await drainOutbox(app)).toBe(1)

    const [done] = await eventsOfType('lead.created')
    expect(done).toMatchObject({ status: 'done', payload: null })
    expect((await notificationsOf('marta'))[0]).toMatchObject({ type: 'new_lead', params: { leadName: 'Valentina Rojas' } })
  })

  it('creates each notice once when an event runs twice', async () => {
    const notice = { crmId: crm.id, leadId: '665f1a2b3c4d5e6f7a8b9c01', leadName: 'Doble', actorId: 'pedro' }
    const handle = app.get(OutboxHandlers).find('lead.created')
    const notifications = app.get<Model<{ sourceId: string }>>(getModelToken(NOTIFICATION_MODEL))

    await handle?.(notice, 'event-twice')
    await handle?.(notice, 'event-twice')

    expect(await notifications.countDocuments({ crmId: toObjectId(crm.id), sourceId: 'event-twice' })).toBe(1)
    const keys = emails.sent.filter((email) => email.subject.endsWith('Doble')).map((email) => email.idempotencyKey)
    expect(keys).toHaveLength(2)
    expect(new Set(keys).size).toBe(1)
  })

  it('keeps an email that could not be sent for a later retry', async () => {
    const invitation = { email: 'ines@example.com', role: 'seller', language: 'es' }
    await as('marta').post(`/crms/${crm.id}/team/invitations`, invitation).expect(201)
    emailBreaker.break()

    await drainOutbox(app)
    emailBreaker.fix()

    const [event] = await eventsOfType('invitation.sent')
    expect(event).toMatchObject({ status: 'pending', attempts: 1, lastError: 'storage is down' })
    expect(event?.availableAt.getTime()).toBeGreaterThan(Date.now())
    expect(emails.sent.filter((email) => email.to === 'ines@example.com')).toEqual([])
  })

  it('gives up after the last attempt', async () => {
    await outboxEvents.updateMany({ type: 'invitation.sent' }, { $set: { attempts: MAX_OUTBOX_ATTEMPTS - 1, availableAt: new Date(0) } })
    emailBreaker.break()

    await drainOutbox(app)
    emailBreaker.fix()

    const [event] = await eventsOfType('invitation.sent')
    expect(event).toMatchObject({ status: 'failed', attempts: MAX_OUTBOX_ATTEMPTS })
    expect(await drainOutbox(app)).toBe(0)
  })
})
