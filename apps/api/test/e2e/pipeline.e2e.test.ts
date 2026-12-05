import { apiErrorSchema, boardSchema, leadSchema, stageListSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const newLead = (name: string, phone: string) => ({
  name,
  company: null,
  phone,
  email: null,
  city: null,
  source: 'Facebook Ads',
  campaign: null,
  valueCents: null,
  currency: 'USD',
  ownerId: null,
  attributes: {},
})

describe('Pipeline', () => {
  let app: INestApplication
  let crm: Organization
  let stages: { id: string; name: string; category: string }[]
  let leadId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })
  const stageOf = (category: string) => stages.find((stage) => stage.category === category)?.id ?? ''

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    stages = stageListSchema.parse((await as('pedro').get(`/crms/${crm.id}/stages`).expect(200)).body).stages
    leadId = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads`, newLead('Valentina', '3001234567')).expect(201)).body).id
    await as('pedro').post(`/crms/${crm.id}/leads`, newLead('Andrés', '3109876543')).expect(201)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('shows the board with every stage and its leads', async () => {
    const board = boardSchema.parse((await as('pedro').get(`/crms/${crm.id}/board`).expect(200)).body)

    expect(board.columns.map((column) => column.stageId)).toEqual(stages.map((stage) => stage.id))
    expect(board.columns[0]?.total).toBe(2)
  })

  it('moves a lead forward and records its milestones', async () => {
    const moved = leadSchema.parse(
      (
        await as('pedro')
          .post(`/crms/${crm.id}/leads/${leadId}/move`, { stageId: stageOf('qualified') })
          .expect(200)
      ).body,
    )

    expect(moved.status).toBe('open')
    expect(moved.milestones.firstContactedAt).not.toBeNull()
    expect(moved.milestones.qualifiedAt).not.toBeNull()
  })

  it('wins a lead with its final value', async () => {
    const body = { stageId: stageOf('won'), valueCents: 320_000 }
    const won = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/move`, body).expect(200)).body)

    expect(won).toMatchObject({ status: 'won', valueCents: 320_000 })
    expect(won.milestones.wonAt).not.toBeNull()
  })

  it('rejects a stage that does not exist', async () => {
    const response = await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/move`, { stageId: '665f1a2b3c4d5e6f7a8b9c99' }).expect(400)

    expect(apiErrorSchema.parse(response.body).reason).toBe('unknown_stage')
  })

  it('lets only admins edit the stages', async () => {
    const drafts = stages.map(({ id, name, category }) => ({ id, name, category }))

    await as('pedro').put(`/crms/${crm.id}/stages`, { stages: drafts }).expect(403)
    await as('marta').put(`/crms/${crm.id}/stages`, { stages: drafts }).expect(200)
  })

  it('validates the new pipeline', async () => {
    await as('marta')
      .put(`/crms/${crm.id}/stages`, { stages: [{ name: 'Ganado', category: 'won' }] })
      .expect(400)
    await as('marta')
      .put(`/crms/${crm.id}/stages`, {
        stages: [
          { name: 'A', category: 'new' },
          { name: 'a', category: 'contacted' },
        ],
      })
      .expect(400)
  })

  it('renames and removes stages, sending their leads to the first one', async () => {
    const first = stages[0]
    const drafts = [
      { id: first?.id, name: 'Recibido', category: 'new' },
      { name: 'En conversación', category: 'contacted' },
    ]

    const saved = stageListSchema.parse((await as('marta').put(`/crms/${crm.id}/stages`, { stages: drafts }).expect(200)).body).stages
    const lead = leadSchema.parse((await as('marta').get(`/crms/${crm.id}/leads/${leadId}`).expect(200)).body)

    expect(saved.map((stage) => stage.name)).toEqual(['Recibido', 'En conversación'])
    expect(lead).toMatchObject({ stageId: first?.id, status: 'open' })
  })
})
