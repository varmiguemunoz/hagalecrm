import {
  agencyCrmDetailSchema,
  agencyCrmPageSchema,
  type CrmAgreement,
  crmWorkspaceSchema,
  meSchema,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { StageRepository } from '@/modules/pipelines'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const agreement: CrmAgreement = {
  guaranteedLeadsPerMonth: 25,
  estimatedLeadsMin: 25,
  estimatedLeadsMax: 40,
  adSpendCents: 150_000,
  monthlyPriceCents: 90_000,
  currency: 'USD',
  startsOn: '2026-12-01',
  billingDay: 5,
  addOns: [{ name: 'Calling agent', priceCents: 30_000 }],
}

describe('Onboarding and client CRMs of an agency', () => {
  let app: INestApplication
  let stages: StageRepository
  let agencyId: string
  let clientCrmId: string
  let otherAgencyId: string

  const server = () => request(app.getHttpServer())
  const as = (userId: string) => ({
    get: (path: string) => server().get(path).set(authHeader(userId)),
    post: (path: string, body: object) => server().post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => server().patch(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => server().put(path).set(authHeader(userId)).send(body),
  })

  beforeAll(async () => {
    app = await createTestApp()
    stages = app.get(StageRepository)
    const otherAgency = await workspaceFactory(app).agency('Other Agency')
    otherAgencyId = otherAgency.id
    await workspaceFactory(app).member('bob', otherAgencyId, 'owner')
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  describe('onboarding', () => {
    it('creates an agency owned by the new user', async () => {
      const response = await as('ana').post('/onboarding/agency', { name: 'Agencia Faro' }).expect(201)
      const workspace = workspaceRefSchema.parse(response.body)
      agencyId = workspace.id

      const me = meSchema.parse((await as('ana').get('/me').expect(200)).body)
      expect(workspace.kind).toBe('agency')
      expect(me.memberships).toEqual([
        { organizationType: 'agency', organizationId: agencyId, organizationName: 'Agencia Faro', role: 'owner' },
      ])
    })

    it('does not onboard a user twice', async () => {
      await as('ana').post('/onboarding/crm', { name: 'Mi CRM', pipelineTemplate: 'generic', language: 'es' }).expect(409)
    })

    it('creates a standalone CRM with the stages of its template', async () => {
      const response = await as('luis')
        .post('/onboarding/crm', { name: 'Panadería La Espiga', pipelineTemplate: 'generic', language: 'es' })
        .expect(201)
      const workspace = workspaceRefSchema.parse(response.body)

      const crmStages = await stages.listByCrm(workspace.id)
      expect(workspace.kind).toBe('crm')
      expect(crmStages.map((stage) => stage.name)).toEqual(['Nuevo', 'Contactado', 'Calificado', 'Negociación', 'Ganado', 'Perdido'])
    })

    it('uses the pipeline of the CRM type when no template is sent', async () => {
      const response = await as('nora').post('/onboarding/crm', { name: 'Academia Nora', crmType: 'courses', language: 'es' }).expect(201)
      const workspace = workspaceRefSchema.parse(response.body)
      const crm = crmWorkspaceSchema.parse((await as('nora').get(`/crms/${workspace.id}`).expect(200)).body)

      expect(crm.crmType).toBe('courses')
      expect((await stages.listByCrm(workspace.id)).map((stage) => stage.name)).toContain('Inscrito')
    })

    it('rejects an unknown CRM type', async () => {
      await as('olga').post('/onboarding/crm', { name: 'Raro', crmType: 'casino', language: 'es' }).expect(400)
    })
  })

  describe('client CRMs', () => {
    it('lets the owner create a client CRM with agreement and pipeline', async () => {
      const response = await as('ana')
        .post(`/agencies/${agencyId}/crms`, { name: 'Monteleone Investments', pipelineTemplate: 'rentals', language: 'en', agreement })
        .expect(201)
      const detail = agencyCrmDetailSchema.parse(response.body)
      clientCrmId = detail.id

      expect(detail.agreement).toMatchObject(agreement)
      expect((await stages.listByCrm(clientCrmId)).at(-2)?.name).toBe('Moved in')
    })

    it('lets an agency admin create a CRM without agreement', async () => {
      await workspaceFactory(app).member('amy', agencyId, 'agency_admin')

      const response = await as('amy')
        .post(`/agencies/${agencyId}/crms`, { name: 'Riverside Homes', crmType: 'services', language: 'es', agreement: null })
        .expect(201)
      const detail = agencyCrmDetailSchema.parse(response.body)

      expect(detail.agreement).toBeNull()
      expect(detail.crmType).toBe('services')
      expect((await stages.listByCrm(detail.id)).map((stage) => stage.name)).toContain('Contratado')
    })

    it('lists the CRMs with the summary of each agreement', async () => {
      const page = agencyCrmPageSchema.parse((await as('ana').get(`/agencies/${agencyId}/crms`).expect(200)).body)

      expect(page.total).toBe(2)
      expect(page.items.find((item) => item.id === clientCrmId)?.agreement).toEqual({
        guaranteedLeadsPerMonth: 25,
        monthlyPriceCents: 90_000,
        currency: 'USD',
      })
    })

    it('pauses and renames a client CRM', async () => {
      const response = await as('amy')
        .patch(`/agencies/${agencyId}/crms/${clientCrmId}`, { status: 'inactive', name: 'Monteleone' })
        .expect(200)

      expect(agencyCrmDetailSchema.parse(response.body)).toMatchObject({ status: 'inactive', name: 'Monteleone' })
      await as('ana').patch(`/agencies/${agencyId}/crms/${clientCrmId}`, { status: 'active' }).expect(200)
    })

    it('saves a new agreement', async () => {
      await as('ana')
        .put(`/agencies/${agencyId}/crms/${clientCrmId}/agreement`, { ...agreement, guaranteedLeadsPerMonth: 60 })
        .expect(200)

      const detail = agencyCrmDetailSchema.parse((await as('ana').get(`/agencies/${agencyId}/crms/${clientCrmId}`).expect(200)).body)
      expect(detail.agreement?.guaranteedLeadsPerMonth).toBe(60)
    })

    it('rejects an estimate whose maximum is below its minimum', async () => {
      await as('ana')
        .put(`/agencies/${agencyId}/crms/${clientCrmId}/agreement`, { ...agreement, estimatedLeadsMin: 50, estimatedLeadsMax: 10 })
        .expect(400)
    })

    it('keeps the agreement out of the client CRM', async () => {
      await workspaceFactory(app).member('carl', clientCrmId, 'admin')

      await as('carl').get(`/crms/${clientCrmId}/agreement`).expect(404)
    })

    it('does not let the client change the agreement or create CRMs', async () => {
      await as('carl').put(`/agencies/${agencyId}/crms/${clientCrmId}/agreement`, agreement).expect(403)
      await as('carl')
        .post(`/agencies/${agencyId}/crms`, { name: 'Mío', pipelineTemplate: 'generic', language: 'es', agreement: null })
        .expect(403)
    })

    it('hides the CRM from another agency even through its own routes', async () => {
      await as('bob').get(`/agencies/${agencyId}/crms/${clientCrmId}`).expect(403)
      await as('bob').get(`/agencies/${otherAgencyId}/crms/${clientCrmId}`).expect(403)
      await as('bob').patch(`/agencies/${otherAgencyId}/crms/${clientCrmId}`, { status: 'inactive' }).expect(403)
      await as('bob').put(`/agencies/${otherAgencyId}/crms/${clientCrmId}/agreement`, agreement).expect(403)
    })
  })
})
