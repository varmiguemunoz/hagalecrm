import { Redis } from 'ioredis'

export const QUEUE_CONNECTION = Symbol('QueueConnection')
export const EVENTS_QUEUE = 'outbox-events'
export const SCHEDULES_QUEUE = 'schedules'

export function createQueueConnection(url: string) {
  return new Redis(url, { family: 0, maxRetriesPerRequest: null })
}
