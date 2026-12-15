import type { OutboxHandlers } from '@/core/events/outbox-handlers'
import { failureOf, isWaiting, type OutboxEvent, type OutboxStore } from '@/core/events/event-outbox'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

const DRAIN_BATCH_SIZE = 50

export class OutboxProcessor {
  constructor(
    private readonly store: OutboxStore,
    private readonly handlers: OutboxHandlers,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async process(eventId: string) {
    const event = await this.store.findById(eventId)
    if (!event || !isWaiting(event)) return

    try {
      await this.handle(event)
      await this.store.markDone(event.id, this.clock())
    } catch (error) {
      await this.store.markFailed(event.id, failureOf(event, messageOf(error), this.clock()))
    }
  }

  async drain() {
    const events = await this.store.claim(this.clock(), DRAIN_BATCH_SIZE)
    for (const event of events) await this.process(event.id)
    return events.length
  }

  private async handle(event: OutboxEvent) {
    const handler = this.handlers.find(event.type)
    if (!handler) throw new Error(`No handler for ${event.type}`)
    await handler(event.payload, event.id)
  }
}
