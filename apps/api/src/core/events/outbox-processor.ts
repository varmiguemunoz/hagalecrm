import type { OutboxHandlers } from '@/core/events/outbox-handlers'
import type { EventOutbox } from '@/core/events/event-outbox'
import { failureOf, isWaiting, type OutboxEvent } from '@/core/events/outbox-event'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

const DRAIN_BATCH_SIZE = 50

export class OutboxProcessor {
  constructor(
    private readonly outbox: EventOutbox,
    private readonly handlers: OutboxHandlers,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async process(eventId: string) {
    const event = await this.outbox.findById(eventId)
    if (!event || !isWaiting(event)) return

    try {
      await this.handle(event)
      await this.outbox.markDone(event.id, this.clock())
    } catch (error) {
      await this.outbox.markFailed(event.id, failureOf(event, messageOf(error), this.clock()))
    }
  }

  async drain() {
    const events = await this.outbox.claim(this.clock(), DRAIN_BATCH_SIZE)
    for (const event of events) await this.process(event.id)
    return events.length
  }

  private async handle(event: OutboxEvent) {
    const handler = this.handlers.find(event.type)
    if (!handler) throw new Error(`No handler for ${event.type}`)
    await handler(event.payload, event.id)
  }
}
