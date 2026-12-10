import {
  type EventOutbox,
  isWaiting,
  OUTBOX_LEASE_MS,
  type OutboxEvent,
  type OutboxFailure,
  type OutboxPayload,
  type OutboxStore,
} from '@/shared/domain/event-outbox'

export class InMemoryOutbox implements EventOutbox, OutboxStore {
  readonly events: (OutboxEvent & { lastError: string | null; processedAt: Date | null })[] = []

  async add(type: string, payload: object) {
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

  async claim(now: Date, limit: number) {
    const due = this.events.filter((event) => isWaiting(event) && event.availableAt <= now).slice(0, limit)
    for (const event of due) Object.assign(event, { status: 'enqueued', availableAt: new Date(now.getTime() + OUTBOX_LEASE_MS) })
    return due
  }

  async findById(id: string) {
    return this.events.find((event) => event.id === id) ?? null
  }

  async markDone(id: string, processedAt: Date) {
    Object.assign(this.eventWith(id), { status: 'done', processedAt, payload: {} })
  }

  async markFailed(id: string, failure: OutboxFailure) {
    Object.assign(this.eventWith(id), failure)
  }

  private eventWith(id: string) {
    const event = this.events.find((candidate) => candidate.id === id)
    if (!event) throw new Error(`Unknown event ${id}`)
    return event
  }
}
