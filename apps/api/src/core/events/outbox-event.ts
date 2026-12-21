const MAX_OUTBOX_ATTEMPTS = 5
const OUTBOX_LEASE_MS = 5 * 60 * 1000
const FIRST_RETRY_DELAY_MS = 30_000

type OutboxPayload = Record<string, unknown>
type OutboxStatus = 'pending' | 'enqueued' | 'done' | 'failed'

interface OutboxEvent {
  id: string
  type: string
  payload: OutboxPayload
  status: OutboxStatus
  attempts: number
  availableAt: Date
}

interface OutboxFailure {
  attempts: number
  status: OutboxStatus
  availableAt: Date
  lastError: string
}

function isWaiting(event: OutboxEvent) {
  return event.status === 'pending' || event.status === 'enqueued'
}

function failureOf(event: OutboxEvent, lastError: string, now: Date): OutboxFailure {
  const attempts = event.attempts + 1
  const delay = FIRST_RETRY_DELAY_MS * 2 ** (attempts - 1)
  return {
    attempts,
    status: attempts >= MAX_OUTBOX_ATTEMPTS ? 'failed' : 'pending',
    availableAt: new Date(now.getTime() + delay),
    lastError,
  }
}

export {
  failureOf,
  isWaiting,
  MAX_OUTBOX_ATTEMPTS,
  OUTBOX_LEASE_MS,
  type OutboxEvent,
  type OutboxFailure,
  type OutboxPayload,
  type OutboxStatus,
}
