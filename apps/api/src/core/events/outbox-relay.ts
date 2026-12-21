import type { EventOutbox } from '@/core/events/event-outbox'
import type { EventQueue } from '@/core/events/event-queue'

const RELAY_BATCH_SIZE = 100

export class OutboxRelay {
  constructor(
    private readonly outbox: EventOutbox,
    private readonly queue: EventQueue,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async relay() {
    const events = await this.outbox.claim(this.clock(), RELAY_BATCH_SIZE)
    for (const event of events) await this.queue.enqueue(event)
    return events.length
  }
}
