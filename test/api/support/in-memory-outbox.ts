import { EventOutbox } from '@/core/events/event-outbox'
import { isWaiting, OUTBOX_LEASE_MS, type OutboxEvent, type OutboxFailure, type OutboxPayload } from '@/core/events/outbox-event'

export class InMemoryOutbox extends EventOutbox {
  readonly events: (OutboxEvent & { lastError: string | null; processedAt: Date | null })[] = []

  constructor() {
    super(null as never)
  }

  override async add(type: string, payload: object) {
    this.events.push({
      id: `event-${this.events.length + 1}`,
      type,
      payload: { ...payload } as OutboxPayload,
      status: 'pending',
      attempts: 0,
      availableAt: new Date(0),
      lastError: null,
      processedAt: null,
    })
  }

  override async claim(now: Date, limit: number) {
    const due = this.events.filter((event) => isWaiting(event) && event.availableAt <= now).slice(0, limit)
    for (const event of due) Object.assign(event, { status: 'enqueued', availableAt: new Date(now.getTime() + OUTBOX_LEASE_MS) })
    return due
  }

  override async findById(id: string) {
    return this.events.find((event) => event.id === id) ?? null
  }

  override async markDone(id: string, processedAt: Date) {
    Object.assign(this.eventWith(id), { status: 'done', processedAt, payload: {} })
  }

  override async markFailed(id: string, failure: OutboxFailure) {
    Object.assign(this.eventWith(id), failure)
  }

  private eventWith(id: string) {
    const event = this.events.find((candidate) => candidate.id === id)
    if (!event) throw new Error(`Unknown event ${id}`)
    return event
  }
}
