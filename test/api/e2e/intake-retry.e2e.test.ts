import { intakeResultSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import { Queue } from 'bullmq'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { REDIS_CLIENT } from '@/core/cache/redis.client'
import { EmailSender } from '@/core/email/email-sender'
import { createIntakeKey } from '@/modules/intake/helpers/intake-key.helper'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { INTAKE_RETRY_QUEUE } from '@/modules/intake/services/intake-retry-queue.service'
import { PipelineSeedService } from '@/modules/pipelines'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { createUnreachableRedis } from '@test/support/unreachable-redis'
import { workspaceFactory } from '@test/support/workspace-factory'

const LEAD = { nombre: 'Valentina', telefono: '3001234567' }
const DATABASE_DOWN = new Error('database is down')

async function createWebhook(app: INestApplication) {
  const crm = await workspaceFactory(app).crm('Clínica Sonrisa', null)
  await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
  const { key, keyHash, keyPrefix } = createIntakeKey()
  await app.get(IntegrationRepository).saveKey(crm.id, { keyHash, keyPrefix, rotatedAt: new Date() })
  return { key, keyHash }
}

const send = (app: INestApplication, key: string, body: object = LEAD) => request(app.getHttpServer()).post(`/intake/${key}`).send(body)

describe('POST /intake/:key when MongoDB fails', () => {
  let app: INestApplication
  let queue: Queue
  let webhook: { key: string; keyHash: string }
  const emails = new InMemoryEmailSender()

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EmailSender).useValue(emails))
    webhook = await createWebhook(app)
    queue = new Queue(INTAKE_RETRY_QUEUE, { connection: app.get(REDIS_CLIENT) })
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    await queue.obliterate({ force: true })
  })

  afterAll(async () => {
    await queue.close()
    await closeTestApp(app)
  })

  it('keeps the lead for a retry, without the plain key, and answers 202', async () => {
    vi.spyOn(app.get(IntegrationRepository), 'findByKeyHash').mockRejectedValue(DATABASE_DOWN)

    const response = await send(app, webhook.key).expect(202)
    const [job] = await queue.getDelayed()

    expect(intakeResultSchema.parse(response.body)).toEqual({ status: 'queued', leadId: null })
    expect(job?.data).toMatchObject({ keyHash: webhook.keyHash, payload: LEAD })
    expect(Date.parse(job?.data.receivedAt)).not.toBeNaN()
    expect(JSON.stringify(job?.data)).not.toContain(webhook.key)
  })

  it('emails an alarm about the kept lead', async () => {
    await vi.waitFor(() => expect(emails.sent[0]?.subject).toBe('Alarma: Un lead del webhook quedó en espera'))
  })

  it('answers before the sender gives up when MongoDB hangs', async () => {
    vi.spyOn(app.get(IntegrationRepository), 'findByKeyHash').mockReturnValue(new Promise(() => undefined))

    await send(app, webhook.key).expect(202)

    expect(await queue.getDelayedCount()).toBe(1)
  }, 15_000)

  it('fails loudly when the lead can not be kept either', async () => {
    vi.spyOn(app.get(IntegrationRepository), 'findByKeyHash').mockRejectedValue(DATABASE_DOWN)
    vi.spyOn(Queue.prototype, 'add').mockRejectedValue(new Error('redis is down'))

    await send(app, webhook.key).expect(500)
  })

  it('never keeps leads that got in or were rejected', async () => {
    await send(app, webhook.key).expect(201)
    await send(app, webhook.key).expect(200)
    await send(app, webhook.key, { nombre: 'Sin contacto' }).expect(400)
    await send(app, 'hk_unknown').expect(404)

    expect(await queue.getDelayedCount()).toBe(0)
  })
})

describe('POST /intake/:key when Redis is unreachable', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(REDIS_CLIENT).useValue(createUnreachableRedis()))
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('still creates the lead', async () => {
    const { key } = await createWebhook(app)

    await send(app, key).expect(201)
  })
})
