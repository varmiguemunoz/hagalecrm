import type { PeriodSummary } from '@/modules/leads/domain/lead-stats'
import type { Recipient } from './notification-ports'

export interface WeeklyReport {
  crmId: string
  crmName: string
  from: Date
  to: Date
  week: PeriodSummary
  month: PeriodSummary
  guaranteedLeadsPerMonth: number | null
}

export const REPORT_MAILER = Symbol('ReportMailer')

export interface ReportMailer {
  sendWeeklyReport(report: WeeklyReport, recipient: Recipient): Promise<void>
}

export const CRM_GUARANTEES = Symbol('CrmGuarantees')

export interface CrmGuarantees {
  guaranteedLeadsPerMonth(crmId: string): Promise<number | null>
}
