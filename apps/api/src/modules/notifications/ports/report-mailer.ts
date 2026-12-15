import type { Recipient } from '@/modules/notifications/domain/recipient'
import type { WeeklyReport } from '@/modules/notifications/domain/weekly-report'

export const REPORT_MAILER = Symbol('ReportMailer')

export interface ReportMailer {
  sendWeeklyReport(report: WeeklyReport, recipient: Recipient): Promise<void>
}
