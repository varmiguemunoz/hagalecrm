import { agencyDashboardSchema, crmDashboardSchema, leadSchema, stageListSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LEAD_MODEL } from '@/modules/leads/infrastructure/persistence/lead.schema'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { authHeader } from '@test/support/fake-auth'
import { sampleAgreement } from '@test/support/sample-agreement'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const lead = (name: string, phone: string, source: string) => ({
  name,
  company: null,
  phone,
  email: null,
  city: null,
  source,
  campaign: 'Diciembre',
  valueCents: null,
  currency: 'USD',
  ownerId: null,
  attributes: {},
})

describe('Dashboards', () => {
  const agreement = sampleAgreement()
  let app: INestApplication
  let agency: Organization
  let crm: Organization
  let otherCrm: Organization
  const period = () => {
    const to = new Date(Date.now() + 60_000)
    return `from=${new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()}&to=${to.toISOString()}`
  }

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    agency = await create.agency('Agencia Faro')
    crm = await create.crm('Clínica Sonrisa', agency.id)
    otherCrm = await create.crm('Taller Ruiz', agency.id)
    for (const id of [crm.id, otherCrm.id]) await app.get(SeedPipeline).execute({ crmId: id, template: 'generic', language: 'es' })
    await create.member('ana', agency.id, 'owner')
    await create.member('pedro', crm.id, 'seller')
    await create.member('marta', crm.id, 'admin')
    await as('ana')
      .put(`/agencies/${agency.id}/crms/${crm.id}/agreement`, sampleAgreement({ guaranteedLeadsPerMonth: 1000 }))
      .expect(200)

    const stages = stageListSchema.parse((await as('pedro').get(`/crms/${crm.id}/stages`).expect(200)).body).stages
    const ids = []
    for (const [index, source] of ['Facebook', 'Facebook', 'Google', 'Referido'].entries()) {
      ids.push(
        leadSchema.parse(
          (
            await as('pedro')
              .post(`/crms/${crm.id}/leads`, lead(`Lead ${index}`, `300100000${index}`, source))
              .expect(201)
          ).body,
        ).id,
      )
    }
    await as('pedro')
      .post(`/crms/${crm.id}/leads/${ids[0]}/move`, { stageId: stages.find((stage) => stage.category === 'won')?.id })
      .expect(200)
    await as('pedro')
      .post(`/crms/${crm.id}/leads/${ids[1]}/move`, { stageId: stages.find((stage) => stage.category === 'qualified')?.id })
      .expect(200)
    await as('pedro').post(`/crms/${crm.id}/leads/${ids[2]}/discard`, { category: 'invalid', reason: null }).expect(200)
    await as('ana')
      .post(`/crms/${otherCrm.id}/leads`, lead('Otro', '3200000000', 'Google'))
      .expect(201)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('shows CRM numbers that match a direct count in the database', async () => {
    const dashboard = crmDashboardSchema.parse((await as('marta').get(`/crms/${crm.id}/dashboard?${period()}`).expect(200)).body)
    const leads = app.get<Model<unknown>>(getModelToken(LEAD_MODEL))
    const received = await leads.countDocuments({ crmId: toObjectId(crm.id), deletedAt: null })
    const won = await leads.countDocuments({ crmId: toObjectId(crm.id), status: 'won' })

    expect(dashboard.totals).toMatchObject({ received, won, delivered: 3, invalid: 1, contacted: 2, qualified: 2, pending: 1 })
    expect(dashboard.granularity).toBe('day')
    expect(dashboard.timeZone).toBe('America/Bogota')
    expect(dashboard.series.reduce((sum, point) => sum + point.received, 0)).toBe(received)
    expect(dashboard.series.length).toBeGreaterThanOrEqual(30)
    expect(new Set(dashboard.series.map((point) => point.bucket)).size).toBe(dashboard.series.length)
    expect(dashboard.bySource[0]).toEqual({ key: 'Facebook', count: 2 })
    expect(dashboard.discardReasons).toEqual([{ key: 'invalid', count: 1 }])
    expect(dashboard.byStage.reduce((sum, stage) => sum + stage.count, 0)).toBe(2)
    expect(dashboard.firstContact.contacted).toBe(2)
    expect(dashboard.guarantee).toMatchObject({ guaranteedLeadsPerMonth: 1000, deliveredThisMonth: 3, isBelowPace: true })
  })

  it('hides the agreement numbers from sellers', async () => {
    const dashboard = crmDashboardSchema.parse((await as('pedro').get(`/crms/${crm.id}/dashboard?${period()}`).expect(200)).body)

    expect(dashboard.guarantee).toBeNull()
    expect(dashboard.alerts.map((alert) => alert.kind)).not.toContain('below_guarantee_pace')
  })

  it('adds up every CRM of the agency, with revenue and alerts', async () => {
    const dashboard = agencyDashboardSchema.parse((await as('ana').get(`/agencies/${agency.id}/dashboard?${period()}`).expect(200)).body)

    expect(dashboard.crmCounts).toEqual({ total: 2, active: 2, paused: 0 })
    expect(dashboard.totals.received).toBe(5)
    expect(dashboard.monthlyRevenue).toEqual([{ currency: agreement.currency, amountCents: agreement.monthlyPriceCents }])
    expect(dashboard.crms.find((row) => row.crmId === crm.id)?.costPerLeadCents).toBe(Math.round(agreement.adSpendCents / 3))
    expect(dashboard.alerts).toContainEqual(expect.objectContaining({ kind: 'below_guarantee_pace', crmId: crm.id }))
  })

  it('keeps dashboards inside their workspace and checks the period', async () => {
    await as('pedro').get(`/agencies/${agency.id}/dashboard?${period()}`).expect(403)
    await as('marta').get(`/crms/${crm.id}/dashboard?from=2026-12-01T00:00:00.000Z&to=2026-11-01T00:00:00.000Z`).expect(400)
    await as('marta').get(`/crms/${crm.id}/dashboard?${period()}&timeZone=Mars/Olympus`).expect(400)
    const mexico = crmDashboardSchema.parse(
      (await as('marta').get(`/crms/${crm.id}/dashboard?${period()}&timeZone=America/Hermosillo`).expect(200)).body,
    )
    expect(mexico.timeZone).toBe('America/Hermosillo')
    expect(mexico.series.reduce((sum, point) => sum + point.received, 0)).toBe(4)
  })
})
