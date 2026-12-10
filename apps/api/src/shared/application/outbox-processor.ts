import { failureOf, isWaiting, type OutboxEvent, type OutboxStore } from '@/shared/domain/event-outbox'

type OutboxHandler = (payload: unknown, eventId: string) => Promise<void>

const DRAIN_BATCH_SIZE = 50

export class OutboxHandlers {
  private readonly handlers = new Map<string, OutboxHandler>()

  on<Payload>(type: string, handler: (payload: Payload, eventId: string) => Promise<void>) {
    this.handlers.set(type, handler as OutboxHandler)
  }

  find(type: string) {
    return this.handlers.get(type)
  }
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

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
