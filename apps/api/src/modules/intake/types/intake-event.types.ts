type IntakeStatus = 'created' | 'duplicate' | 'error'

interface IntakeEvent {
  id: string
  crmId: string
  status: IntakeStatus
  leadId: string | null
  error: string | null
  payload: string
  receivedAt: Date
}

type NewIntakeEvent = Omit<IntakeEvent, 'id'>

interface IntakeEventFilter {
  status?: IntakeStatus
  page: number
  pageSize: number
}

export type { IntakeEvent, IntakeEventFilter, IntakeStatus, NewIntakeEvent }
