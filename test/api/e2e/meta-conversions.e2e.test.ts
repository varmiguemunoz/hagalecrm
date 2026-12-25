import { createHash } from 'node:crypto'
import { apiErrorSchema, leadPageSchema, metaConversionsStatusSchema, stageListSchema, webhookKeySchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { toObjectId } from '@/core/database/object-id'
import { MetaConversionsClient } from '@/modules/conversions/clients/meta-conversions.client'
import { META_CONVERSION_EVENT_MODEL } from '@/modules/conversions/schemas/meta-conversion-event.schema'
import { META_CONVERSIONS_SETTINGS_MODEL } from '@/modules/conversions/schemas/meta-conversions-settings.schema'
import { SECRETS_KEY } from '@/modules/conversions/helpers/secret-cipher.helper'
import type { MetaPayload } from '@/modules/conversions/types/meta-conversions.types'
import { PipelineSeedService } from '@/modules/pipelines'
import type { Organization } from '@/modules/workspaces'
import { authHeader } from '@test/support/fake-auth'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const TOKEN = 'EAAB-e2e-secret-token-7788'
const PIXEL = '123456789012345'
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const connection = { pixelId: PIXEL, accessToken: TOKEN, testEventCode: null }

class RecordingMetaClient extends MetaConversionsClient {
  readonly calls: { pixelId: string; accessToken: string; payload: MetaPayload }[] = []

  override async send(pixelId: string, accessToken: string, payload: MetaPayload) {
    this.calls.push({ pixelId, accessToken, payload })
    return { ok: true as const }
  }
}

describe('Meta conversions', () => {
  let app: INestApplication
  let crm: Organization
  let wonStageId: string
  let newStageId: string
  const meta = new RecordingMetaClient()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })
  const settingsPath = () => `/crms/${crm.id}/meta-conversions`
  const statusOf = async () => metaConversionsStatusSchema.parse((await as('marta').get(settingsPath()).expect(200)).body)
  const countOf = (name: string) => app.get<Model<unknown>>(getModelToken(name)).countDocuments({ crmId: toObjectId(crm.id) })
  const move = (leadId: string, stageId: string) => as('marta').post(`/crms/${crm.id}/leads/${leadId}/move`, { stageId }).expect(200)

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(MetaConversionsClient).useValue(meta))
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    const otherCrm = await create.crm('Ferretería Norte', null)
    await create.member('lucia', otherCrm.id, 'admin')
    const { stages } = stageListSchema.parse((await as('marta').get(`/crms/${crm.id}/stages`).expect(200)).body)
    wonStageId = stages.find((stage) => stage.category === 'won')?.id ?? ''
    newStageId = stages[0]?.id ?? ''
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('is only for admins', async () => {
    await as('pedro').get(settingsPath()).expect(403)
    await as('pedro').put(settingsPath(), connection).expect(403)
    await as('pedro').delete(settingsPath()).expect(403)
  })

  it('is out of reach for the admin of another CRM', async () => {
    await as('lucia').get(settingsPath()).expect(403)
    await as('lucia').put(settingsPath(), connection).expect(403)
    await as('lucia').delete(settingsPath()).expect(403)
  })

  it('connects the pixel and never gives the token back', async () => {
    const saved = await as('marta').put(settingsPath(), connection).expect(200)

    expect(metaConversionsStatusSchema.parse(saved.body)).toMatchObject({
      isAvailable: true,
      isConnected: true,
      pixelId: PIXEL,
      tokenHint: '7788',
    })
    const read = await as('marta').get(settingsPath()).expect(200)
    expect(JSON.stringify([saved.body, read.body])).not.toContain(TOKEN)
  })

  it('sends one purchase when a webhook lead is won, however often it happens', async () => {
    const { key } = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body)
    const payload = { nombre: 'Ana Ruiz', email: 'Ana@Example.com', telefono: '300 123 4567', fbclid: 'AbC123', valor: '150000' }
    await request(app.getHttpServer())
      .post(`/intake/${key}`)
      .send({ ...payload, moneda: 'COP' })
      .expect(201)
    const lead = leadPageSchema.parse((await as('marta').get(`/crms/${crm.id}/leads`).expect(200)).body).items[0]
    const leadId = lead?.id ?? ''
    expect(lead?.attributes).toEqual({})

    await move(leadId, wonStageId)
    await drainOutbox(app)
    await drainOutbox(app)
    await move(leadId, newStageId)
    await move(leadId, wonStageId)
    await drainOutbox(app)

    expect(meta.calls).toHaveLength(1)
    expect(meta.calls[0]).toMatchObject({ pixelId: PIXEL, accessToken: TOKEN })
    expect(meta.calls[0]?.payload).toEqual({
      data: [
        {
          event_name: 'Purchase',
          event_time: expect.any(Number),
          event_id: `won-${leadId}`,
          action_source: 'system_generated',
          user_data: {
            em: [sha256('ana@example.com')],
            ph: [sha256('573001234567')],
            fn: [sha256('ana')],
            ln: [sha256('ruiz')],
            external_id: [sha256(leadId)],
            fbc: expect.stringMatching(/^fb\.1\.\d{13}\.AbC123$/),
          },
          custom_data: { value: 150000, currency: 'COP', lead_event_source: 'HágaleCRM' },
        },
      ],
    })
    expect((await statusOf()).lastSentAt).not.toBeNull()
  })

  it('disconnects the pixel', async () => {
    await as('marta').delete(settingsPath()).expect(200)

    expect(await statusOf()).toMatchObject({ isConnected: false, pixelId: null, tokenHint: null })
  })

  it('removes everything of a deleted CRM', async () => {
    await as('marta').put(settingsPath(), connection).expect(200)
    expect(await countOf(META_CONVERSION_EVENT_MODEL)).toBe(1)

    await as('marta').delete(`/crms/${crm.id}`).expect(204)
    await drainOutbox(app)

    expect(await countOf(META_CONVERSION_EVENT_MODEL)).toBe(0)
    expect(await countOf(META_CONVERSIONS_SETTINGS_MODEL)).toBe(0)
  })

  it('cannot be connected without a secrets key', async () => {
    const keyless = await createTestApp((builder) => builder.overrideProvider(SECRETS_KEY).useValue(null))
    const create = workspaceFactory(keyless)
    const other = await create.crm('Taller Ruiz', null)
    await create.member('tom', other.id, 'admin')
    const path = `/crms/${other.id}/meta-conversions`

    const refused = await request(keyless.getHttpServer()).put(path).set(authHeader('tom')).send(connection).expect(409)
    const status = await request(keyless.getHttpServer()).get(path).set(authHeader('tom')).expect(200)

    expect(apiErrorSchema.parse(refused.body).reason).toBe('meta_not_available')
    expect(metaConversionsStatusSchema.parse(status.body)).toMatchObject({ isAvailable: false, isConnected: false })
    await keyless.close()
  })
})
