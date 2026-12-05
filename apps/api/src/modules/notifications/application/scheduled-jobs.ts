import type { ActivityRepository } from '@/modules/activities/domain/activity.repository'
import type { LeadStats } from '@/modules/leads/domain/lead-stats'
import type { NotificationSettingsRepository } from '@/modules/notifications/domain/notification'
import type { NotificationDirectory } from '@/modules/notifications/domain/notification-ports'
import type { CrmGuarantees, ReportMailer } from '@/modules/notifications/domain/report-ports'
import type { NotificationEvents } from './notification-events'

const DUE_WINDOW_MS = 60 * 60 * 1000
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export class NotifyDueTasks {
  constructor(
    private readonly directory: NotificationDirectory,
    private readonly activities: ActivityRepository,
    private readonly events: NotificationEvents,
  ) {}

  async execute(now: Date) {
    const until = new Date(now.getTime() + DUE_WINDOW_MS)
    let notified = 0

    for (const crmId of await this.directory.activeCrmIds()) {
      const tasks = await this.activities.dueTasks(crmId, until)
      for (const task of tasks) {
        if (!task.assigneeId || !task.dueAt) continue
        await this.events.taskDue({ crmId, title: task.title ?? '', assigneeId: task.assigneeId }, task.dueAt)
      }
      if (tasks.length > 0)
        await this.activities.markDueNotified(
          crmId,
          tasks.map((task) => task.id),
          now,
        )
      notified += tasks.length
    }
    return notified
  }
}

export interface WeeklyReportPorts {
  directory: NotificationDirectory
  settings: NotificationSettingsRepository
  stats: Pick<LeadStats, 'summary'>
  guarantees: CrmGuarantees
  mailer: ReportMailer
}

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}

export class SendWeeklyReports {
  constructor(private readonly ports: WeeklyReportPorts) {}

  async execute(now: Date) {
    let sent = 0
    for (const crmId of await this.ports.directory.activeCrmIds()) {
      sent += await this.sendFor(crmId, now)
    }
    return sent
  }

  private async sendFor(crmId: string, now: Date) {
    const { directory, settings, stats, guarantees, mailer } = this.ports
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
