import { activitySchema, crmPeopleSchema, leadSchema, taskPageSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Agency people inside a client CRM', () => {
  let app: INestApplication
  let clientCrm: Organization
  let leadId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
  })
  const task = (assigneeId: string | null) => ({ type: 'task', title: 'Llamar', body: null, dueAt: '2026-12-08T15:00:00.000Z', assigneeId })

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    const agency = await create.agency('Agencia Faro')
    clientCrm = await create.crm('Clínica Sonrisa', agency.id)
    await app.get(SeedPipeline).execute({ crmId: clientCrm.id, template: 'generic', language: 'es' })
    await create.member('ana', agency.id, 'owner')
    await create.member('amy', agency.id, 'agency_admin')
    await create.member('sam', clientCrm.id, 'seller')
    for (const user of ['ana', 'amy', 'sam']) await as(user).get('/me').expect(200)

    const lead = { name: 'Valentina', company: null, phone: '3001234567', email: null, city: null, source: null, campaign: null }
    const body = { ...lead, valueCents: null, currency: 'USD', ownerId: null, attributes: {} }
    leadId = leadSchema.parse((await as('ana').post(`/crms/${clientCrm.id}/leads`, body).expect(201)).body).id
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('lists the owner and admins of the agency as people of the CRM', async () => {
    const { people } = crmPeopleSchema.parse((await as('sam').get(`/crms/${clientCrm.id}/people`).expect(200)).body)

    expect(people.map((person) => person.userId)).toEqual(['ana', 'amy', 'sam'])
  })

  it('lets the agency owner take tasks and leads, or leave a task unassigned', async () => {
    const mine = activitySchema.parse(
      (await as('ana').post(`/crms/${clientCrm.id}/leads/${leadId}/activities`, task('ana')).expect(201)).body,
    )
    const nobodys = activitySchema.parse(
      (await as('ana').post(`/crms/${clientCrm.id}/leads/${leadId}/activities`, task(null)).expect(201)).body,
    )
    const lead = leadSchema.parse((await as('sam').patch(`/crms/${clientCrm.id}/leads/${leadId}`, { ownerId: 'amy' }).expect(200)).body)
    const anaTasks = taskPageSchema.parse((await as('ana').get(`/crms/${clientCrm.id}/my-tasks`).expect(200)).body)

    expect(mine.assigneeId).toBe('ana')
    expect(nobodys.assigneeId).toBeNull()
    expect(lead.ownerId).toBe('amy')
    expect(anaTasks.items.map((item) => item.id)).toEqual([mine.id])
  })
})
