import type { Queue } from 'bullmq'
import type { EventQueue } from '@hagalecrm/api/core/events/event-queue'
import type { OutboxEvent } from '@hagalecrm/api/core/events/outbox-event'

const KEEP_FAILED_JOBS = 1000

export class BullmqEventQueue implements EventQueue {
  constructor(private readonly queue: Queue) {}

  async enqueue(event: OutboxEvent) {
    await this.queue.add(
      event.type,
      { eventId: event.id },
      { jobId: `${event.id}-${event.attempts}`, removeOnComplete: true, removeOnFail: KEEP_FAILED_JOBS },
    )
  }
}
