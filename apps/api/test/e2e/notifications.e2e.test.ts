import {
  apiErrorSchema,
  leadSchema,
  notificationPageSchema,
  notificationSettingsSchema,
  unreadCountSchema,
  webhookKeySchema,
} from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LEAD_STATS, type LeadStats } from '@/modules/leads/domain/lead-stats'
import { LEAD_MODEL } from '@/modules/leads/infrastructure/persistence/lead.schema'
import { NotifyDueTasks, SendWeeklyReports } from '@/modules/notifications/application/scheduled-jobs'
import { MongoJobLock } from '@/modules/notifications/infrastructure/jobs/mongo-job.lock'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { EMAIL_SENDER } from '@/shared/domain/email-sender'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Notifications', () => {
  const emails = new InMemoryEmailSender()
  let app: INestApplication
  let crm: Organization
  let leadId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })
  const notificationsOf = async (userId: string) => notificationPageSchema.parse((await as(userId).get('/notifications').expect(200)).body)
  const unreadOf = async (userId: string) =>
    unreadCountSchema.parse((await as(userId).get('/notifications/unread-count').expect(200)).body).count

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EMAIL_SENDER).useValue(emails))
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    await create.member('luis', crm.id, 'seller')
    for (const user of ['marta', 'pedro', 'luis']) await as(user).get('/me').expect(200)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('tells the admins when a lead arrives from a form, in the app and by email', async () => {
    const key = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body).key
    const response = await request(app.getHttpServer())
      .post(`/intake/${key}`)
      .send({ nombre: 'Valentina', telefono: '3001234567' })
      .expect(201)
    leadId = response.body.leadId

    const [notification] = (await notificationsOf('marta')).items
    expect(notification).toMatchObject({ type: 'new_lead', crmId: crm.id, link: `/crm/${crm.id}/leads/${leadId}` })
    expect(notification?.params).toMatchObject({ leadName: 'Valentina', crmName: 'Clínica Sonrisa' })
    expect(emails.sent.at(-1)).toMatchObject({ to: 'marta@example.com', subject: 'Nuevo lead en Clínica Sonrisa: Valentina' })
    expect(await unreadOf('pedro')).toBe(0)
  })

  it('tells the new owner when a lead is assigned to them', async () => {
    await as('marta').patch(`/crms/${crm.id}/leads/${leadId}`, { ownerId: 'pedro' }).expect(200)

    expect((await notificationsOf('pedro')).items[0]).toMatchObject({ type: 'lead_assigned', params: { leadName: 'Valentina' } })
  })

  it('tells the assignee about a new task and reminds them before it is due', async () => {
    const dueAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()
    await as('pedro')
      .post(`/crms/${crm.id}/leads/${leadId}/activities`, { type: 'task', title: 'Confirmar cita', body: null, dueAt, assigneeId: 'luis' })
      .expect(201)

    const reminded = await app.get(NotifyDueTasks).execute(new Date())
    const remindedAgain = await app.get(NotifyDueTasks).execute(new Date())

    expect((await notificationsOf('luis')).items.map((notification) => notification.type)).toEqual(['task_due', 'task_assigned'])
    expect(reminded).toBe(1)
    expect(remindedAgain).toBe(0)
  })

  it('marks notifications as read', async () => {
    const [first] = (await notificationsOf('luis')).items
    await as('luis').post(`/notifications/${first?.id}/read`).expect(204)
    expect(await unreadOf('luis')).toBe(1)

    await as('luis').post('/notifications/read-all').expect(204)
    expect(await unreadOf('luis')).toBe(0)
  })

  it('lets admins choose who hears about new leads', async () => {
    await as('pedro')
      .put(`/crms/${crm.id}/notification-settings`, { newLeadRecipients: ['pedro'], weeklyReportRecipients: null })
      .expect(403)
    const rejected = await as('marta').put(`/crms/${crm.id}/notification-settings`, {
      newLeadRecipients: ['stranger'],
      weeklyReportRecipients: null,
    })
    const saved = await as('marta').put(`/crms/${crm.id}/notification-settings`, {
      newLeadRecipients: ['luis'],
      weeklyReportRecipients: ['marta', 'pedro'],
    })

    expect(rejected.status).toBe(400)
    expect(apiErrorSchema.parse(rejected.body).message).toBeTruthy()
    expect(notificationSettingsSchema.parse(saved.body)).toEqual({
      newLeadRecipients: ['luis'],
      weeklyReportRecipients: ['marta', 'pedro'],
    })

    const body = { name: 'Andrés', company: null, phone: '3109876543', email: null, city: null, source: null, campaign: null }
    await as('pedro')
      .post(`/crms/${crm.id}/leads`, { ...body, valueCents: null, currency: 'USD', ownerId: null, attributes: {} })
      .expect(201)
    expect((await notificationsOf('luis')).items[0]).toMatchObject({ type: 'new_lead', params: { leadName: 'Andrés' } })
  })

  it('counts the week from the database and sends the weekly report to the chosen people', async () => {
    const now = new Date(Date.now() + 1000)
    const from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const leads = app.get<Model<{ crmId: unknown; createdAt: Date; deletedAt: Date | null }>>(getModelToken(LEAD_MODEL))
    const directCount = await leads.countDocuments({ crmId: toObjectId(crm.id), deletedAt: null, createdAt: { $gte: from, $lt: now } })

    const summary = await app.get<LeadStats>(LEAD_STATS).summary(crm.id, from, now)
    const sent = await app.get(SendWeeklyReports).execute(now)
    const reports = emails.sent.filter((email) => email.subject === 'Reporte semanal de Clínica Sonrisa')

    expect(summary.received).toBe(directCount)
    expect(summary).toMatchObject({ received: 2, delivered: 2, pending: 2 })
    expect(sent).toBe(2)
    expect(reports.map((email) => email.to).sort()).toEqual(['marta@example.com', 'pedro@example.com'])
    expect(reports[0]?.text).toContain('Leads recibidos: 2')
  })

  it('lets only one server run a job at a time', async () => {
    const lock = app.get(MongoJobLock)

    expect(await lock.acquire('test-job', 60_000)).toBe(true)
    expect(await lock.acquire('test-job', 60_000)).toBe(false)
    await lock.release('test-job')
    expect(await lock.acquire('test-job', 60_000)).toBe(true)
  })

  it('keeps leads of the CRM intact', async () => {
    expect(leadSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads/${leadId}`).expect(200)).body).ownerId).toBe('pedro')
  })
})
