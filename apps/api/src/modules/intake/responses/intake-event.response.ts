import type { IntakeEvent } from '@/modules/intake/types/intake-event.types'

function toEventResponse(event: IntakeEvent) {
  return {
    id: event.id,
    status: event.status,
    leadId: event.leadId,
    error: event.error,
    payload: event.payload,
    receivedAt: event.receivedAt.toISOString(),
  }
}

export { toEventResponse }
