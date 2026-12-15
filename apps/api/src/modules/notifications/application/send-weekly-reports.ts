import { Inject, Injectable } from '@nestjs/common'
import { LEAD_STATS, type LeadStats } from '@/modules/leads'
import {
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationSettingsRepository,
} from '@/modules/notifications/ports/notification-settings.repository'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'
import { REPORT_MAILER, type ReportMailer } from '@/modules/notifications/ports/report-mailer'
import { CRM_GUARANTEES, type CrmGuarantees } from '@/modules/notifications/ports/crm-guarantees'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}

@Injectable()
export class SendWeeklyReports {
  constructor(
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
    @Inject(NOTIFICATION_SETTINGS_REPOSITORY) private readonly settings: NotificationSettingsRepository,
    @Inject(LEAD_STATS) private readonly stats: Pick<LeadStats, 'summary'>,
    @Inject(CRM_GUARANTEES) private readonly guarantees: CrmGuarantees,
    @Inject(REPORT_MAILER) private readonly mailer: ReportMailer,
  ) {}

  async execute(now: Date) {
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
