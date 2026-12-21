import { crmPeopleSchema, notificationPageSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/workspaces'
import { PipelineSeedService } from '@/modules/pipelines'
import { EmailSender } from '@/core/email/email-sender'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('New-lead notices in an agency with several CRMs', () => {
  let app: INestApplication
  let clinic: Organization
  let dental: Organization
  const emails = new InMemoryEmailSender()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })
  const newLeadsOf = async (userId: string) => {
    const page = notificationPageSchema.parse((await as(userId).get('/notifications').expect(200)).body)
    return page.items.filter((notification) => notification.type === 'new_lead').map((notification) => notification.crmId)
  }
  const createLead = async (userId: string, crm: Organization, name: string, phone: string) => {
    const lead = { name, company: null, phone, email: null, city: null, source: null, campaign: null }
    await as(userId)
      .post(`/crms/${crm.id}/leads`, { ...lead, valueCents: null, currency: 'USD', ownerId: null, attributes: {} })
      .expect(201)
    await drainOutbox(app)
  }

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EmailSender).useValue(emails))
    const create = workspaceFactory(app)
    const agency = await create.agency('Agencia Faro')
    clinic = await create.crm('Clínica Sonrisa', agency.id)
    dental = await create.crm('Dental Norte', agency.id)
    for (const crm of [clinic, dental]) await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('ana', agency.id, 'owner')
    await create.member('amy', agency.id, 'agency_admin')
    await create.member('sam', clinic.id, 'admin')
    await create.member('sol', clinic.id, 'seller')
    await create.member('tom', dental.id, 'seller')
    for (const user of ['ana', 'amy', 'sam', 'sol', 'tom']) await as(user).get('/me').expect(200)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('tells where each person of the CRM comes from', async () => {
    const { people } = crmPeopleSchema.parse((await as('sam').get(`/crms/${clinic.id}/people`).expect(200)).body)

    expect(Object.fromEntries(people.map((person) => [person.userId, person.source]))).toEqual({
      ana: 'agency',
      amy: 'agency',
      sam: 'direct',
      sol: 'direct',
    })
  })

  it('tells who saved a phone for WhatsApp, without sharing the number', async () => {
    await as('sol').put('/me/phone', { phone: '+573001112233' }).expect(200)

    const { people } = crmPeopleSchema.parse((await as('sam').get(`/crms/${clinic.id}/people`).expect(200)).body)

    expect(Object.fromEntries(people.map((person) => [person.userId, person.hasPhone]))).toEqual({
      ana: false,
      amy: false,
      sam: false,
      sol: true,
    })
    expect(JSON.stringify(people)).not.toContain('2233')
  })

  it('tells every member of the CRM and nobody from the agency or another CRM', async () => {
    await createLead('ana', clinic, 'Valentina', '3001234567')

    expect(await newLeadsOf('sam')).toEqual([clinic.id])
    expect(await newLeadsOf('sol')).toEqual([clinic.id])
    expect(await newLeadsOf('ana')).toEqual([])
    expect(await newLeadsOf('amy')).toEqual([])
    expect(await newLeadsOf('tom')).toEqual([])
    expect(emails.sent.map((email) => email.to).sort()).toEqual(['sam@example.com', 'sol@example.com'])
  })

  it('also tells the agency people chosen for that CRM only', async () => {
    await as('ana')
      .put(`/crms/${clinic.id}/notification-settings`, { newLeadRecipients: ['amy'], weeklyReportRecipients: null })
      .expect(200)

    await createLead('sol', clinic, 'Camila', '3002223344')
    await createLead('tom', dental, 'Andrés', '3005556677')

    expect(await newLeadsOf('amy')).toEqual([clinic.id])
    expect(await newLeadsOf('sam')).toEqual([clinic.id, clinic.id])
    expect(await newLeadsOf('ana')).toEqual([])
    expect(await newLeadsOf('tom')).toEqual([])
  })
})
