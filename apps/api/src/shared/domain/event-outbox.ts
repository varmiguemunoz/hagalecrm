export const EVENT_OUTBOX = Symbol('EventOutbox')
export const OUTBOX_STORE = Symbol('OutboxStore')
export const EVENT_QUEUE = Symbol('EventQueue')
export const MAX_OUTBOX_ATTEMPTS = 5
export const OUTBOX_LEASE_MS = 5 * 60 * 1000

const FIRST_RETRY_DELAY_MS = 30_000

export type OutboxPayload = Record<string, unknown>
export type OutboxStatus = 'pending' | 'enqueued' | 'done' | 'failed'

export interface OutboxEvent {
  id: string
  type: string
  payload: OutboxPayload
  status: OutboxStatus
  attempts: number
  availableAt: Date
}

export interface OutboxFailure {
  attempts: number
  status: OutboxStatus
  availableAt: Date
  lastError: string
}

export interface EventOutbox {
  add(type: string, payload: object): Promise<void>
}

export interface OutboxStore {
  claim(now: Date, limit: number): Promise<OutboxEvent[]>
  findById(id: string): Promise<OutboxEvent | null>
  markDone(id: string, processedAt: Date): Promise<void>
  markFailed(id: string, failure: OutboxFailure): Promise<void>
}

export interface EventQueue {
  enqueue(event: OutboxEvent): Promise<void>
}

export function isWaiting(event: OutboxEvent) {
  return event.status === 'pending' || event.status === 'enqueued'
}

export function failureOf(event: OutboxEvent, lastError: string, now: Date): OutboxFailure {
  const attempts = event.attempts + 1
  const delay = FIRST_RETRY_DELAY_MS * 2 ** (attempts - 1)
  return {
    attempts,
    status: attempts >= MAX_OUTBOX_ATTEMPTS ? 'failed' : 'pending',
    availableAt: new Date(now.getTime() + delay),
    lastError,
  }
}
