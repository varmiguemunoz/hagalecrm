import { OutboxHandlers } from '@hagalecrm/api/shared/application/outbox-processor'
import { EVENT_OUTBOX, type EventOutbox, OUTBOX_STORE, type OutboxStore } from '@hagalecrm/api/shared/domain/event-outbox'
import { Test, type TestingModule } from '@nestjs/testing'
import { Queue } from 'bullmq'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createQueueConnection, SCHEDULES_QUEUE } from '@/queue.connection'
import { DUE_TASKS_JOB, WEEKLY_REPORT_JOB } from '@/schedules.worker'
import { WorkerModule } from '@/worker.module'
import { eventually } from '@test/support/eventually'

describe('Worker', () => {
  let worker: TestingModule
  let outbox: EventOutbox
  let store: OutboxStore
  const delivered: { payload: unknown; eventId: string }[] = []
  const failedEventIds: string[] = []

  const eventWithStatus = (eventId: string, status: string) =>
    eventually(async () => {
      const event = await store.findById(eventId)
      return event?.status === status ? event : null
    })

  beforeAll(async () => {
    worker = await Test.createTestingModule({ imports: [WorkerModule] }).compile()
    const handlers = worker.get(OutboxHandlers)
    handlers.on('test.delivered', async (payload, eventId) => void delivered.push({ payload, eventId }))
    handlers.on('test.failing', async (_payload, eventId) => {
      failedEventIds.push(eventId)
      throw new Error('email provider is down')
    })
    outbox = worker.get(EVENT_OUTBOX)
    store = worker.get(OUTBOX_STORE)
    await worker.init()
  })

  afterAll(async () => {
    await worker.close()
  })

  it('delivers every outbox event on its own', async () => {
    await outbox.add('test.delivered', { leadName: 'Camila Vega' })

    const [delivery] = await eventually(async () => (delivered.length > 0 ? delivered : null))

    expect(delivery?.payload).toEqual({ leadName: 'Camila Vega' })
    expect(await eventWithStatus(delivery?.eventId ?? '', 'done')).toBeTruthy()
  })

  it('keeps a failing event for a later retry', async () => {
    await outbox.add('test.failing', {})

    const [eventId = ''] = await eventually(async () => (failedEventIds.length > 0 ? failedEventIds : null))
    const event = await eventWithStatus(eventId, 'pending')

    expect(event.attempts).toBe(1)
    expect(event.availableAt.getTime()).toBeGreaterThan(Date.now())
  })

  it('schedules the due tasks and the Monday report', async () => {
    const connection = createQueueConnection(process.env.REDIS_URL ?? '')
    const queue = new Queue(SCHEDULES_QUEUE, { connection })

    const schedulers = await queue.getJobSchedulers()
    await queue.close()
    connection.disconnect()

    expect(schedulers.map((scheduler) => scheduler.key).sort()).toEqual([DUE_TASKS_JOB, WEEKLY_REPORT_JOB])
    expect(schedulers.find((scheduler) => scheduler.key === WEEKLY_REPORT_JOB)).toMatchObject({
      pattern: '0 8 * * 1',
      tz: 'America/Bogota',
    })
  })
})
