import type { SystemAlarm } from '@/core/alerts/system-alarm'
import type { OutboxHandlers } from '@/core/events/outbox-handlers'
import type { EventOutbox } from '@/core/events/event-outbox'
import { failureOf, isWaiting, type OutboxEvent, type OutboxFailure } from '@/core/events/outbox-event'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

function crmIdOf(event: OutboxEvent) {
  const crmId = event.payload.crmId
  return typeof crmId === 'string' ? crmId : null
}

const DRAIN_BATCH_SIZE = 50

export class OutboxProcessor {
  constructor(
    private readonly outbox: EventOutbox,
    private readonly handlers: OutboxHandlers,
    private readonly clock: () => Date = () => new Date(),
    private readonly alarm: SystemAlarm | null = null,
  ) {}

  async process(eventId: string) {
    const event = await this.outbox.findById(eventId)
    if (!event || !isWaiting(event)) return

    try {
      await this.handle(event)
      await this.outbox.markDone(event.id, this.clock())
    } catch (error) {
      const failure = failureOf(event, messageOf(error), this.clock())
      await this.outbox.markFailed(event.id, failure)
      if (failure.status === 'failed') await this.raiseGaveUp(event, failure)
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

  private async raiseGaveUp(event: OutboxEvent, failure: OutboxFailure) {
    const crmId = crmIdOf(event)
    await this.alarm?.raise({
      kind: 'outbox_failed',
      crmId,
      summary: `El evento ${event.type} falló ${failure.attempts} veces y no se volverá a intentar`,
      detail: `Evento ${event.id}${crmId ? ` del CRM ${crmId}` : ''}. Último error: ${failure.lastError}`,
      path: crmId ? `/crm/${crmId}` : '/',
    })
  }
}
