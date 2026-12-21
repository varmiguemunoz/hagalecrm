import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EmailSender } from '@/core/email/email-sender'
import { weeklyReportEmail } from '@/modules/notifications/helpers/weekly-report-email.helper'
import type { Recipient, WeeklyReport } from '@/modules/notifications/types/notification.types'

@Injectable()
class ReportMailerService {
  constructor(private readonly email: EmailSender) {}

  async sendWeeklyReport(report: WeeklyReport, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(weeklyReportEmail(report, recipient.email, env.FRONTEND_URL))
  }
}

export { ReportMailerService }
