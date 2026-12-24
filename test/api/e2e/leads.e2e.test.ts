import { apiErrorSchema, crmPeopleSchema, leadPageSchema, leadSchema, stageListSchema, taskPageSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LEAD_MODEL } from '@/modules/leads/schemas/lead.schema'
import type { Organization } from '@/modules/workspaces'
import { PipelineSeedService } from '@/modules/pipelines'
import { toObjectId } from '@/core/database/object-id'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const newLead = {
  name: 'Valentina Rojas',
  company: 'Sonrisa',
  phone: '+57 300 123 4567',
  email: 'valentina@example.com',
  city: 'Medellín',
  source: 'Facebook Ads',
  campaign: 'Diciembre',
  valueCents: 150_000,
  currency: 'USD',
  ownerId: null,
  attributes: { tratamiento: 'Ortodoncia' },
}

describe('Leads', () => {
  let app: INestApplication
  let crm: Organization
  let otherCrm: Organization
  let leadId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    otherCrm = await create.crm('Taller Ruiz', null)
    await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    await create.member('tom', otherCrm.id, 'admin')
    await as('pedro').get('/me').expect(200)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('lists the stages and the people of the CRM', async () => {
    const stages = stageListSchema.parse((await as('pedro').get(`/crms/${crm.id}/stages`).expect(200)).body)
    const people = crmPeopleSchema.parse((await as('pedro').get(`/crms/${crm.id}/people`).expect(200)).body)

    expect(stages.stages[0]).toMatchObject({ name: 'Nuevo', category: 'new' })
    expect(people.people.map((person) => person.userId).sort()).toEqual(['marta', 'pedro'])
  })

  it('creates a lead in the first stage', async () => {
    const response = await as('pedro').post(`/crms/${crm.id}/leads`, newLead).expect(201)
    const lead = leadSchema.parse(response.body)
    leadId = lead.id

    expect(lead).toMatchObject({ status: 'open', origin: 'manual', phone: '+573001234567', attributes: { tratamiento: 'Ortodoncia' } })
  })

  it('answers "already exists" with a link to the lead', async () => {
    const response = await as('marta')
      .post(`/crms/${crm.id}/leads`, { ...newLead, email: null, phone: '3001234567' })
      .expect(409)

    expect(apiErrorSchema.parse(response.body)).toMatchObject({ reason: 'duplicate_lead', existingLeadId: leadId })
  })

  it('needs a phone or an email', async () => {
    await as('pedro')
      .post(`/crms/${crm.id}/leads`, { ...newLead, phone: null, email: null })
      .expect(400)
  })

  it('assigns the lead and rejects strangers as owners', async () => {
    const response = await as('marta').patch(`/crms/${crm.id}/leads/${leadId}`, { ownerId: 'pedro' }).expect(200)
    const rejected = await as('marta').patch(`/crms/${crm.id}/leads/${leadId}`, { ownerId: 'tom' }).expect(400)

    expect(leadSchema.parse(response.body).ownerId).toBe('pedro')
    expect(apiErrorSchema.parse(rejected.body).reason).toBe('unknown_owner')
  })

  it('searches by name, phone and email, and filters by owner', async () => {
    const byPhone = leadPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads?search=300123`).expect(200)).body)
    const byOwner = leadPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads?ownerId=pedro`).expect(200)).body)
    const unassigned = leadPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads?ownerId=unassigned`).expect(200)).body)

    expect(byPhone.items.map((lead) => lead.id)).toEqual([leadId])
    expect(byOwner.total).toBe(1)
    expect(unassigned.total).toBe(0)
  })

  it('discards with a reason and restores', async () => {
    const discarded = leadSchema.parse(
      (await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/discard`, { category: 'invalid', reason: 'Número falso' }).expect(200)).body,
    )
    const open = leadPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads?status=open`).expect(200)).body)
    const restored = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/restore`).expect(200)).body)

    expect(discarded.discard).toMatchObject({ category: 'invalid', reason: 'Número falso' })
    expect(open.total).toBe(0)
    expect(restored.status).toBe('open')
  })

  it('keeps the leads inside their CRM', async () => {
    await as('tom').get(`/crms/${crm.id}/leads`).expect(403)
    await as('tom').get(`/crms/${otherCrm.id}/leads/${leadId}`).expect(404)
  })

  it('deletes the tasks of a deleted lead and keeps the tasks of other leads', async () => {
    const task = (title: string) => ({ type: 'task', title, body: null, dueAt: '2026-12-19T14:00:00.000Z', assigneeId: 'marta' })
    const kept = leadSchema.parse(
      (
        await as('marta')
          .post(`/crms/${crm.id}/leads`, { ...newLead, phone: '3009998877', email: null })
          .expect(201)
      ).body,
    )
    const doomed = leadSchema.parse(
      (
        await as('marta')
          .post(`/crms/${crm.id}/leads`, { ...newLead, phone: '3007776655', email: null })
          .expect(201)
      ).body,
    )
    await as('marta').post(`/crms/${crm.id}/leads/${kept.id}/activities`, task('Llamar')).expect(201)
    await as('marta').post(`/crms/${crm.id}/leads/${doomed.id}/activities`, task('Revisar contrato')).expect(201)
    await as('marta').post(`/crms/${crm.id}/leads/${doomed.id}/discard`, { category: 'spam', reason: null }).expect(200)

    await as('marta').delete(`/crms/${crm.id}/leads/${doomed.id}`).expect(204)

    const pending = taskPageSchema.parse((await as('marta').get(`/crms/${crm.id}/tasks?assignee=all`).expect(200)).body)
    expect(pending.items.map((item) => [item.leadId, item.title])).toEqual([[kept.id, 'Llamar']])
    expect(pending.total).toBe(1)
  })

  it('lets only admins delete, and only discarded leads', async () => {
    const notDiscarded = await as('marta').delete(`/crms/${crm.id}/leads/${leadId}`).expect(409)
    await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/discard`, { category: 'spam', reason: null }).expect(200)
    await as('pedro').delete(`/crms/${crm.id}/leads/${leadId}`).expect(403)
    await as('marta').delete(`/crms/${crm.id}/leads/${leadId}`).expect(204)

    expect(apiErrorSchema.parse(notDiscarded.body).reason).toBe('lead_not_discarded')
    await as('marta').get(`/crms/${crm.id}/leads/${leadId}`).expect(404)
  })

  it('creates a lead in the stage chosen for it, and only in a stage of its own CRM', async () => {
    const { stages } = stageListSchema.parse((await as('pedro').get(`/crms/${crm.id}/stages`).expect(200)).body)
    const wonStage = stages.find((stage) => stage.category === 'won')
    const body = { ...newLead, phone: '3015550000', email: null, stageId: wonStage?.id }

    const lead = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads`, body).expect(201)).body)
    const refused = apiErrorSchema.parse((await as('tom').post(`/crms/${otherCrm.id}/leads`, body).expect(400)).body)

    expect(lead).toMatchObject({ stageId: wonStage?.id, status: 'won' })
    expect(refused.reason).toBe('unknown_stage')
  })

  it('searches 10.000 leads in less than 300 ms', async () => {
    const leads = app.get<Model<unknown>>(getModelToken(LEAD_MODEL))
    const documents = Array.from({ length: 10_000 }, (_, index) => ({
      crmId: toObjectId(crm.id),
      name: `Lead ${index}`,
      phone: `+1713555${String(index).padStart(4, '0')}`,
      searchText: `lead ${index} 1713555${String(index).padStart(4, '0')}`,
      origin: 'csv',
      status: 'open',
      createdBy: 'seed',
      updatedBy: 'seed',
    }))
    await leads.insertMany(documents)

    const startedAt = performance.now()
    const page = leadPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads?search=lead 99`).expect(200)).body)
    const elapsed = performance.now() - startedAt

    expect(page.total).toBe(111)
    expect(elapsed).toBeLessThan(300)
  })
})
