import type { EventQueue, OutboxStore } from '@/shared/domain/event-outbox'

const RELAY_BATCH_SIZE = 100

export class OutboxRelay {
  constructor(
    private readonly store: OutboxStore,
    private readonly queue: EventQueue,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async relay() {
    const events = await this.store.claim(this.clock(), RELAY_BATCH_SIZE)
    for (const event of events) await this.queue.enqueue(event)
    return events.length
  }
}
