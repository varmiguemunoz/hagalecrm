import { Injectable } from '@nestjs/common'
import { NotificationDispatcher } from '@/core/notifications/notification.dispatcher'
import { LeadStatsRepository } from '@/modules/leads'
import { CrmGuaranteesService } from '@/modules/notifications/services/crm-guarantees.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { WeeklyReport } from '@/modules/notifications/types/notification.types'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}

@Injectable()
class WeeklyReportService {
  constructor(
    private readonly directory: NotificationDirectoryService,
    private readonly stats: LeadStatsRepository,
    private readonly guarantees: CrmGuaranteesService,
    private readonly dispatcher: NotificationDispatcher,
  ) {}

  async send(now: Date) {
    let sent = 0
    for (const crmId of await this.directory.activeCrmIds()) {
      const { sent: sentForCrm } = await this.dispatcher.dispatch('report.weekly', await this.reportOf(crmId, now))
      sent += sentForCrm
    }
    return sent
  }

  private async reportOf(crmId: string, now: Date): Promise<WeeklyReport> {
    const from = new Date(now.getTime() - WEEK_MS)
    const [crmName, week, month, guaranteedLeadsPerMonth] = await Promise.all([
      this.directory.crmName(crmId),
      this.stats.summary(crmId, from, now),
      this.stats.summary(crmId, startOfMonth(now), now),
      this.guarantees.guaranteedLeadsPerMonth(crmId),
    ])
    return { crmId, crmName, from, to: now, week, month, guaranteedLeadsPerMonth }
  }
}

export { WeeklyReportService }
