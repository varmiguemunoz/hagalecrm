export type IntakeStatus = 'created' | 'duplicate' | 'error'

export interface IntakeEvent {
  id: string
  crmId: string
  status: IntakeStatus
  leadId: string | null
  error: string | null
  payload: string
  receivedAt: Date
}

export type NewIntakeEvent = Omit<IntakeEvent, 'id'>

const MAX_PAYLOAD_LENGTH = 4000

export function payloadSnapshot(payload: unknown) {
  const text = JSON.stringify(payload ?? null) ?? 'null'
  return text.length > MAX_PAYLOAD_LENGTH ? `${text.slice(0, MAX_PAYLOAD_LENGTH)}…` : text
}
