import type { OutboxEvent } from '@/core/events/outbox-event'

interface EventQueue {
  enqueue(event: OutboxEvent): Promise<void>
}

export type { EventQueue }
