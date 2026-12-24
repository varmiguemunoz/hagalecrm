import { crmDashboardSchema, crmWorkspaceSchema, dashboardLayoutSchema, leadSchema, stageListSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PipelineSeedService } from '@/modules/pipelines'
import { OrganizationRepository, type Organization } from '@/modules/workspaces'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('CRM types and dashboard blocks', () => {
  let app: INestApplication
  let academy: Organization
  let workshop: Organization

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })
  const period = () => {
    const to = new Date(Date.now() + 60_000)
    return `from=${new Date(to.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()}&to=${to.toISOString()}`
  }
  const layoutOf = async (crmId: string, userId: string) =>
    dashboardLayoutSchema.parse((await as(userId).get(`/crms/${crmId}/dashboard-layout`).expect(200)).body)
  const dashboardOf = async (crmId: string, userId: string) =>
    crmDashboardSchema.parse((await as(userId).get(`/crms/${crmId}/dashboard?${period()}`).expect(200)).body)

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    academy = await app
      .get(OrganizationRepository)
      .create({ type: 'crm', name: 'Academia Norte', status: 'active', parentAgencyId: null, crmType: 'courses' })
    workshop = await create.crm('Taller Ruiz', null)
    await app.get(PipelineSeedService).seed({ crmId: academy.id, template: 'courses', language: 'es' })
    await create.member('marta', academy.id, 'admin')
    await create.member('pedro', academy.id, 'seller')
    await create.member('tom', workshop.id, 'admin')

    const stages = stageListSchema.parse((await as('pedro').get(`/crms/${academy.id}/stages`).expect(200)).body).stages
    const lead = leadSchema.parse(
      (
        await as('pedro')
          .post(`/crms/${academy.id}/leads`, {
            name: 'Sofía',
            company: null,
            phone: '3005550001',
            email: null,
            city: null,
            source: 'Instagram',
            campaign: null,
            valueCents: 450_000,
            currency: 'COP',
            ownerId: 'pedro',
            attributes: {},
          })
          .expect(201)
      ).body,
    )
    await as('pedro')
      .post(`/crms/${academy.id}/leads/${lead.id}/move`, { stageId: stages.find((stage) => stage.category === 'won')?.id })
      .expect(200)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('starts with the dashboard template of the CRM type', async () => {
    const layout = await layoutOf(academy.id, 'pedro')

    expect(layout.isCustom).toBe(false)
    expect(layout.blocks.map((block) => block.kind)).toEqual(expect.arrayContaining(['revenue_won', 'win_rate', 'funnel']))
    expect((await layoutOf(workshop.id, 'tom')).blocks.map((block) => block.kind)).toContain('guarantee')
  })

  it('computes the sales numbers only when the dashboard has sales blocks', async () => {
    const dashboard = await dashboardOf(academy.id, 'marta')

    expect(dashboard.blocks.map((block) => block.kind)).toContain('revenue_won')
    expect(dashboard.sales).toMatchObject({
      wonValue: [{ currency: 'COP', amountCents: 450_000 }],
      averageTicket: [{ currency: 'COP', amountCents: 450_000 }],
      winRate: 100,
      wonByOwner: [{ ownerId: 'pedro', count: 1 }],
    })
    expect(dashboard.activity).toBeNull()
    expect((await dashboardOf(workshop.id, 'tom')).sales).toBeNull()
  })

  it('lets only admins change the dashboard, and only of their own CRM', async () => {
    const blocks = [
      { id: 'won', kind: 'leads_won', x: 0, y: 0, w: 12, h: 4 },
      { id: 'tasks', kind: 'overdue_tasks', x: 3, y: 4, w: 5, h: 3 },
    ]
    const tooSmall = [{ id: 'won', kind: 'leads_won', x: 0, y: 0, w: 2, h: 3 }]
    const overlapping = [blocks[0], { ...blocks[1], y: 2 }]

    await as('pedro').put(`/crms/${academy.id}/dashboard-layout`, { blocks }).expect(403)
    await as('tom').put(`/crms/${academy.id}/dashboard-layout`, { blocks }).expect(403)
    await as('tom').get(`/crms/${academy.id}/dashboard-layout`).expect(403)
    await as('marta')
      .put(`/crms/${academy.id}/dashboard-layout`, { blocks: [...blocks, { ...blocks[0], id: 'again', y: 7 }] })
      .expect(400)
    await as('marta').put(`/crms/${academy.id}/dashboard-layout`, { blocks: tooSmall }).expect(400)
    await as('marta').put(`/crms/${academy.id}/dashboard-layout`, { blocks: overlapping }).expect(400)
    const saved = dashboardLayoutSchema.parse((await as('marta').put(`/crms/${academy.id}/dashboard-layout`, { blocks }).expect(200)).body)

    expect(saved).toEqual({ blocks, isCustom: true })
    expect(await layoutOf(academy.id, 'pedro')).toEqual(saved)
    expect((await layoutOf(workshop.id, 'tom')).isCustom).toBe(false)
  })

  it('computes the activity numbers once an activity block is on the dashboard', async () => {
    const dashboard = await dashboardOf(academy.id, 'pedro')

    expect(dashboard.activity).toEqual({ calls: 0, meetings: 0, overdueTasks: 0 })
    expect(dashboard.sales).toBeNull()
  })

  it('never shows the guarantee block to a seller', async () => {
    await as('marta')
      .put(`/crms/${academy.id}/dashboard-layout`, {
        blocks: [
          { id: 'g', kind: 'guarantee', x: 0, y: 0, w: 6, h: 6 },
          { id: 'won', kind: 'leads_won', x: 6, y: 0, w: 4, h: 3 },
        ],
      })
      .expect(200)

    expect((await layoutOf(academy.id, 'pedro')).blocks.map((block) => block.kind)).toEqual(['leads_won'])
    expect((await dashboardOf(academy.id, 'pedro')).blocks.map((block) => block.kind)).toEqual(['leads_won'])
    expect((await layoutOf(academy.id, 'marta')).blocks).toHaveLength(2)
  })

  it('changes the CRM type without touching a saved dashboard', async () => {
    await as('pedro').patch(`/crms/${academy.id}/type`, { crmType: 'services' }).expect(403)
    const crm = crmWorkspaceSchema.parse((await as('marta').patch(`/crms/${academy.id}/type`, { crmType: 'services' }).expect(200)).body)

    expect(crm.crmType).toBe('services')
    expect((await layoutOf(academy.id, 'marta')).isCustom).toBe(true)
  })

  it('goes back to the template of the new type', async () => {
    await as('pedro').delete(`/crms/${academy.id}/dashboard-layout`).expect(403)
    const layout = dashboardLayoutSchema.parse((await as('marta').delete(`/crms/${academy.id}/dashboard-layout`).expect(200)).body)

    expect(layout.isCustom).toBe(false)
    expect(layout.blocks.map((block) => block.kind)).toContain('overdue_tasks')
  })
})
