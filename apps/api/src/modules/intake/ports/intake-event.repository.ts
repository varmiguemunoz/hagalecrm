import type { IntakeEvent, IntakeStatus, NewIntakeEvent } from '@/modules/intake/domain/intake-event'

export const INTAKE_EVENT_REPOSITORY = Symbol('IntakeEventRepository')

export interface IntakeEventFilter {
  status?: IntakeStatus
  page: number
  pageSize: number
}

export interface IntakeEventRepository {
  record(event: NewIntakeEvent): Promise<void>
  list(crmId: string, filter: IntakeEventFilter): Promise<{ items: IntakeEvent[]; total: number }>
  countErrors(crmId: string, since: Date): Promise<number>
}
