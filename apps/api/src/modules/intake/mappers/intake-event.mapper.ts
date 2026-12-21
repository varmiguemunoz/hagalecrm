import type { IntakeEventDocument } from '@/modules/intake/schemas/intake-event.schema'
import type { IntakeEvent } from '@/modules/intake/types/intake-event.types'

function toIntakeEvent(document: IntakeEventDocument): IntakeEvent {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    status: document.status,
    leadId: document.leadId?.toString() ?? null,
    error: document.error ?? null,
    payload: document.payload,
    receivedAt: document.receivedAt,
  }
}

export { toIntakeEvent }
