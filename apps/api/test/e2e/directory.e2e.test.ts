import {
  activityTimelineSchema,
  apiErrorSchema,
  companyDetailSchema,
  companySchema,
  contactDetailSchema,
  contactPageSchema,
  contactSchema,
  leadContactLinkSchema,
  leadSchema,
} from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Contacts and companies', () => {
  let app: INestApplication
  let crm: Organization
  let otherCrm: Organization
  let leadId: string
  let contactId: string
  let companyId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    crm = await create.crm('Agencia interna', null)
    otherCrm = await create.crm('Otro', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'b2b', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    await create.member('tom', otherCrm.id, 'admin')
    const body = {
      name: 'Laura Gómez',
      company: 'Constructora Prado',
      phone: '3015550101',
      email: 'laura@prado.example',
      city: 'Bogotá',
      source: 'Referido',
      campaign: null,
      valueCents: 500_000,
      currency: 'USD',
      ownerId: null,
      attributes: {},
    }
    leadId = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads`, body).expect(201)).body).id
    await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/activities`, { type: 'call', title: null, body: 'Pidió propuesta' }).expect(201)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('turns a lead into a contact with its company', async () => {
    const link = leadContactLinkSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/contact`).expect(200)).body)
    contactId = link.contact.id
    companyId = link.lead.companyId ?? ''

    expect(link.contact).toMatchObject({ name: 'Laura Gómez', companyName: 'Constructora Prado' })
    expect(link.lead.contactId).toBe(contactId)
  })

  it('shows the contact with its company, leads and history', async () => {
    const detail = contactDetailSchema.parse((await as('pedro').get(`/crms/${crm.id}/contacts/${contactId}`).expect(200)).body)
    const history = activityTimelineSchema.parse((await as('pedro').get(`/crms/${crm.id}/activities?leadIds=${leadId}`).expect(200)).body)

    expect(detail.company?.name).toBe('Constructora Prado')
    expect(detail.leads.map((lead) => lead.id)).toEqual([leadId])
    expect(history.items.map((activity) => activity.type)).toContain('call')
    expect(history.items[0]?.leadName).toBe('Laura Gómez')
  })

  it('creates a second opportunity for the same contact', async () => {
    const body = {
      name: 'Laura Gómez — bodega',
      company: null,
      phone: null,
      email: 'laura2@prado.example',
      city: null,
      source: null,
      campaign: null,
    }
    const lead = { ...body, valueCents: null, currency: 'USD', ownerId: null, contactId, companyId, attributes: {} }
    await as('pedro').post(`/crms/${crm.id}/leads`, lead).expect(201)

    const company = companyDetailSchema.parse((await as('pedro').get(`/crms/${crm.id}/companies/${companyId}`).expect(200)).body)

    expect(company.leads).toHaveLength(2)
    expect(company.contacts.map((contact) => contact.id)).toEqual([contactId])
  })

  it('rejects links to contacts of another CRM', async () => {
    const foreign = contactSchema.parse(
      (
        await as('tom')
          .post(`/crms/${otherCrm.id}/contacts`, { name: 'X', email: null, phone: null, jobTitle: null, companyId: null, notes: null })
          .expect(201)
      ).body,
    )
    const response = await as('pedro').patch(`/crms/${crm.id}/leads/${leadId}`, { contactId: foreign.id }).expect(400)

    expect(apiErrorSchema.parse(response.body).reason).toBe('unknown_contact')
  })

  it('searches contacts and edits them', async () => {
    await as('pedro').patch(`/crms/${crm.id}/contacts/${contactId}`, { jobTitle: 'Gerente de compras' }).expect(200)
    const page = contactPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/contacts?search=compras`).expect(200)).body)

    expect(page.items[0]).toMatchObject({ id: contactId, jobTitle: 'Gerente de compras' })
  })

  it('lets only admins delete, and unlinks the leads', async () => {
    const company = companySchema.parse(
      (
        await as('pedro')
          .post(`/crms/${crm.id}/companies`, { name: 'Vacía', website: null, phone: null, city: null, notes: null })
          .expect(201)
      ).body,
    )
    await as('pedro').delete(`/crms/${crm.id}/companies/${company.id}`).expect(403)
    await as('marta').delete(`/crms/${crm.id}/contacts/${contactId}`).expect(204)

    const lead = leadSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads/${leadId}`).expect(200)).body)
    expect(lead.contactId).toBeNull()
  })
})
