import { describe, expect, it } from 'vitest'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'
import { OutboxRelay } from '@/core/events/outbox-relay'
import { failureOf, MAX_OUTBOX_ATTEMPTS, OUTBOX_LEASE_MS, type OutboxEvent } from '@/core/events/outbox-event'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'
import { RecordingAlarm } from '@test/support/in-memory-alarm'

const now = new Date('2026-12-08T15:00:00Z')

function pendingEvent(attempts: number): OutboxEvent {
  return { id: 'event-1', type: 'lead.created', payload: {}, status: 'pending', attempts, availableAt: now }
}

function setup(handle: (payload: { leadName: string }) => Promise<void>) {
  const outbox = new InMemoryOutbox()
  const handlers = new OutboxHandlers()
  const alarm = new RecordingAlarm()
  handlers.on('lead.created', handle)
  return { outbox, alarm, processor: new OutboxProcessor(outbox, handlers, () => now, alarm) }
}

describe('Outbox retries', () => {
  it('waits longer after every failed attempt', () => {
    const first = failureOf(pendingEvent(0), 'timeout', now)
    const second = failureOf(pendingEvent(1), 'timeout', now)

    expect(first).toMatchObject({ attempts: 1, status: 'pending', lastError: 'timeout' })
    expect(second.availableAt.getTime() - now.getTime()).toBe(2 * (first.availableAt.getTime() - now.getTime()))
  })

  it('gives up after the last attempt', () => {
    expect(failureOf(pendingEvent(MAX_OUTBOX_ATTEMPTS - 1), 'timeout', now).status).toBe('failed')
  })
})

describe('Outbox processor', () => {
  it('runs the handler of each pending event and marks it done', async () => {
    const handled: string[] = []
    const { outbox, processor } = setup(async ({ leadName }) => {
      handled.push(leadName)
    })
    await outbox.add('lead.created', { leadName: 'Valentina' })
    await outbox.add('lead.created', { leadName: 'Pedro' })

    expect(await processor.drain()).toBe(2)
    expect(handled).toEqual(['Valentina', 'Pedro'])
    expect(outbox.events.map((event) => event.status)).toEqual(['done', 'done'])
  })

  it('keeps a failed event for a later retry', async () => {
    const { outbox, processor } = setup(async () => {
      throw new Error('email provider is down')
    })
    await outbox.add('lead.created', { leadName: 'Valentina' })

    await processor.drain()

    expect(outbox.events[0]).toMatchObject({ status: 'pending', attempts: 1, lastError: 'email provider is down' })
    expect(await processor.drain()).toBe(0)
  })

  it('raises the alarm only when the last attempt fails', async () => {
    const { outbox, alarm, processor } = setup(async () => {
      throw new Error('email provider is down')
    })
    await outbox.add('lead.created', { crmId: 'crm-1', leadName: 'Valentina' })
    const event = outbox.events[0]!

    for (let attempt = 1; attempt < MAX_OUTBOX_ATTEMPTS; attempt++) {
      await processor.process(event.id)
      Object.assign(event, { status: 'pending' })
    }
    expect(alarm.raised).toEqual([])

    await processor.process(event.id)

    expect(event.status).toBe('failed')
    expect(alarm.raised).toEqual([expect.objectContaining({ kind: 'outbox_failed', crmId: 'crm-1', path: '/crm/crm-1' })])
    expect(alarm.raised[0]?.detail).toContain('email provider is down')
  })

  it('fails an event nobody knows how to handle', async () => {
    const { outbox, processor } = setup(async () => {})
    await outbox.add('lead.vanished', {})

    await processor.drain()

    expect(outbox.events[0]).toMatchObject({ attempts: 1, lastError: 'No handler for lead.vanished' })
  })

  it('ignores an event that was already processed', async () => {
    const handled: string[] = []
    const { outbox, processor } = setup(async ({ leadName }) => {
      handled.push(leadName)
    })
    await outbox.add('lead.created', { leadName: 'Valentina' })

    await processor.process('event-1')
    await processor.process('event-1')

    expect(handled).toEqual(['Valentina'])
  })
})

describe('Outbox relay', () => {
  function relayAt(outbox: InMemoryOutbox, clock: { now: Date }) {
    const queued: string[] = []
    const relay = new OutboxRelay(outbox, { enqueue: async (event) => void queued.push(event.id) }, () => clock.now)
    return { queued, relay }
  }

  it('puts each due event in the queue only once', async () => {
    const outbox = new InMemoryOutbox()
    const clock = { now }
    const { queued, relay } = relayAt(outbox, clock)
    await outbox.add('lead.created', { leadName: 'Valentina' })

    await relay.relay()
    await relay.relay()

    expect(queued).toEqual(['event-1'])
    expect(outbox.events[0]?.status).toBe('enqueued')
  })

  it('queues an event again when its job got lost', async () => {
    const outbox = new InMemoryOutbox()
    const clock = { now }
    const { queued, relay } = relayAt(outbox, clock)
    await outbox.add('lead.created', { leadName: 'Valentina' })
    await relay.relay()

    clock.now = new Date(now.getTime() + OUTBOX_LEASE_MS)
    await relay.relay()

    expect(queued).toEqual(['event-1', 'event-1'])
  })

  it('runs every handler of the event, even after one of them fails, and retries the event', async () => {
    const outbox = new InMemoryOutbox()
    const handlers = new OutboxHandlers()
    const ran: string[] = []
    handlers.on('lead.deleted', async () => {
      ran.push('notifications')
      throw new Error('down')
    })
    handlers.on('lead.deleted', async () => void ran.push('intake'))
    await outbox.add('lead.deleted', {})

    await new OutboxProcessor(outbox, handlers, () => now).drain()

    expect(ran).toEqual(['notifications', 'intake'])
    expect(outbox.events[0]).toMatchObject({ status: 'pending', attempts: 1, lastError: 'down' })
  })

  it('hands the event id to the handler so it can avoid repeating work', async () => {
    const outbox = new InMemoryOutbox()
    const handlers = new OutboxHandlers()
    const seen: string[] = []
    handlers.on('lead.created', async (_payload, eventId) => void seen.push(eventId))
    await outbox.add('lead.created', {})

    await new OutboxProcessor(outbox, handlers, () => now).drain()

    expect(seen).toEqual(['event-1'])
  })
})
