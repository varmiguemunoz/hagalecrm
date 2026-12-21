import { Injectable } from '@nestjs/common'
import { LeadStatsRepository } from '@/modules/leads'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { CrmGuaranteesService } from '@/modules/notifications/services/crm-guarantees.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import { ReportMailerService } from '@/modules/notifications/services/report-mailer.service'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}

@Injectable()
class WeeklyReportService {
  constructor(
    private readonly directory: NotificationDirectoryService,
    private readonly settings: NotificationSettingsRepository,
    private readonly stats: LeadStatsRepository,
    private readonly guarantees: CrmGuaranteesService,
    private readonly mailer: ReportMailerService,
  ) {}

  async send(now: Date) {
    let sent = 0
    for (const crmId of await this.directory.activeCrmIds()) {
      sent += await this.sendFor(crmId, now)
    }
    return sent
  }

  private async sendFor(crmId: string, now: Date) {
    const { directory, settings, stats, guarantees, mailer } = this
    const from = new Date(now.getTime() - WEEK_MS)
    const [crmName, week, month, guaranteedLeadsPerMonth, { weeklyReportRecipients }] = await Promise.all([
      directory.crmName(crmId),
      stats.summary(crmId, from, now),
      stats.summary(crmId, startOfMonth(now), now),
      guarantees.guaranteedLeadsPerMonth(crmId),
      settings.get(crmId),
    ])
    const recipients = await directory.recipients(weeklyReportRecipients ?? (await directory.defaultRecipientIds(crmId)))
    const report = { crmId, crmName, from, to: now, week, month, guaranteedLeadsPerMonth }

    const results = await Promise.allSettled(
      recipients.filter((recipient) => recipient.email).map((recipient) => mailer.sendWeeklyReport(report, recipient)),
    )
    return results.filter((result) => result.status === 'fulfilled').length
  }
}

export { WeeklyReportService }
