import { REDIS_CLIENT } from '@hagalecrm/api/core/cache/redis.client'
import { EventOutbox } from '@hagalecrm/api/core/events/event-outbox'
import { IntakeEventRepository } from '@hagalecrm/api/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@hagalecrm/api/modules/intake/repositories/integration.repository'
import { IntakeLeadsService } from '@hagalecrm/api/modules/intake/services/intake-leads.service'
import { INTAKE_RETRY_QUEUE, IntakeRetryQueue } from '@hagalecrm/api/modules/intake/services/intake-retry-queue.service'
import { PipelineSeedService } from '@hagalecrm/api/modules/pipelines/index'
import { OrganizationRepository } from '@hagalecrm/api/modules/workspaces/index'
import { Test, type TestingModule } from '@nestjs/testing'
import { Queue } from 'bullmq'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { WorkerModule } from '@/worker.module'
import { eventually } from '@test/support/eventually'

const KEY_HASH = 'a'.repeat(64)
const RECEIVED_AT = new Date('2026-12-20T10:00:00.000Z')
const NOW = 0

describe('Kept webhook leads', () => {
  let worker: TestingModule
  let queue: Queue
  let crmId: string

  const receptions = async () => (await worker.get(IntakeEventRepository).list(crmId, { page: 1, pageSize: 10 })).items
  const keep = (payload: unknown, keyHash = KEY_HASH) =>
    worker.get(IntakeRetryQueue).add({ keyHash, payload, receivedAt: RECEIVED_AT }, NOW)

  beforeAll(async () => {
    worker = await Test.createTestingModule({ imports: [WorkerModule] }).compile()
    await worker.init()
    queue = new Queue(INTAKE_RETRY_QUEUE, { connection: worker.get(REDIS_CLIENT) })
    const crm = await worker
      .get(OrganizationRepository)
      .create({ type: 'crm', name: 'Clínica Sonrisa', status: 'active', parentAgencyId: null })
    crmId = crm.id
    await worker.get(PipelineSeedService).seed({ crmId, template: 'generic', language: 'es' })
    await worker.get(IntegrationRepository).saveKey(crmId, { keyHash: KEY_HASH, keyPrefix: 'hk_test', rotatedAt: new Date() })
  })

  afterAll(async () => {
    await queue.close()
    await worker.close()
  })

  it('get in once, with their reception date, and publish the new lead', async () => {
    const published = vi.spyOn(worker.get(EventOutbox), 'add')

    await keep({ nombre: 'Valentina', telefono: '3001234567' })
    const events = await eventually(async () => ((await receptions()).length > 0 ? receptions() : null))

    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ status: 'created', receivedAt: RECEIVED_AT })
    expect(published.mock.calls.filter(([type]) => type === 'lead.created')).toHaveLength(1)
  })

  it('do not create a second lead when the first attempt had already saved it', async () => {
    await keep({ nombre: 'Valentina', telefono: '3001234567' })
    const events = await eventually(async () => ((await receptions()).length > 1 ? receptions() : null))

    expect(events.map((event) => event.status).sort()).toEqual(['created', 'duplicate'])
    expect(new Set(events.map((event) => event.leadId)).size).toBe(1)
  })

  it('stay in the queue while MongoDB keeps failing', async () => {
    const take = vi.spyOn(worker.get(IntakeLeadsService), 'take').mockRejectedValueOnce(new Error('database is down'))

    await keep({ nombre: 'Camila', telefono: '3009876543' })
    const [job] = await eventually(async () => {
      const waiting = await queue.getDelayed()
      return waiting.length > 0 && take.mock.calls.length > 0 ? waiting : null
    })
    await job?.promote()
    const events = await eventually(async () => ((await receptions()).length > 2 ? receptions() : null))

    expect(events.filter((event) => event.status === 'created')).toHaveLength(2)
  })

  it('are set aside, not retried, when the key does not exist', async () => {
    await keep({ telefono: '3001112233' }, 'b'.repeat(64))
    const [job] = await eventually(async () => {
      const failed = await queue.getFailed()
      return failed.length > 0 ? failed : null
    })

    expect(job?.data.payload).toEqual({ telefono: '3001112233' })
    expect(await queue.getDelayedCount()).toBe(0)
  })
})
