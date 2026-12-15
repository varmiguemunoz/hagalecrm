import type { PeriodSummary } from '@/modules/leads'

export interface WeeklyReport {
  crmId: string
  crmName: string
  from: Date
  to: Date
  week: PeriodSummary
  month: PeriodSummary
  guaranteedLeadsPerMonth: number | null
}
