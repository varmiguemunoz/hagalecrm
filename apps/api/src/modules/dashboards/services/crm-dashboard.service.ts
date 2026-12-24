import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '@/core/errors/domain-error'
import { REPORT_TIME_ZONE } from '@/core/time/report-time-zone'
import { ActivityStatsRepository } from '@/modules/activities'
import { UserRepository } from '@/modules/auth'
import { CrmMetricsService } from '@/modules/dashboards/services/crm-metrics.service'
import { DashboardLayoutService } from '@/modules/dashboards/services/dashboard-layout.service'
import { needsSection } from '@/modules/dashboards/helpers/dashboard-blocks.helper'
import { firstContactStats } from '@/modules/dashboards/helpers/first-contact.helper'
import { type DashboardScope, type DashboardRequest, scopeOf } from '@/modules/dashboards/helpers/period.helper'
import { salesSummaryOf } from '@/modules/dashboards/helpers/sales-summary.helper'
import { LeadStatsRepository, type PeriodTotals } from '@/modules/leads'
import { StageRepository } from '@/modules/pipelines'
import { OrganizationRepository } from '@/modules/workspaces'

@Injectable()
class CrmDashboardService {
  constructor(
    private readonly crmMetrics: CrmMetricsService,
    private readonly layouts: DashboardLayoutService,
    private readonly organizations: OrganizationRepository,
    private readonly stages: StageRepository,
    private readonly leadStats: LeadStatsRepository,
    private readonly activityStats: ActivityStatsRepository,
    private readonly users: UserRepository,
    @Inject(REPORT_TIME_ZONE) private readonly timeZone: string,
  ) {}

  async get(crmId: string, request: DashboardRequest) {
    const crm = await this.organizations.findById(crmId)
    if (crm?.type !== 'crm') throw new DomainError('NOT_FOUND', 'CRM not found')

    const scope = scopeOf(request, this.timeZone)
    const layout = await this.layouts.get(crm)
    const [metrics, byStage] = await Promise.all([this.crmMetrics.forCrm(crm, scope), this.openLeadsByStage(crmId)])
    const [sales, activity] = await Promise.all([
      needsSection(layout.blocks, 'sales') ? this.salesOf(crmId, scope, metrics.totals) : null,
      needsSection(layout.blocks, 'activity') ? this.activityOf(crmId, scope) : null,
    ])
    return {
      ...scope,
      blocks: layout.blocks,
      metrics,
      byStage,
      firstContact: firstContactStats(metrics.firstContactMinutes),
      sales,
      activity,
    }
  }

  private async salesOf(crmId: string, { period }: DashboardScope, totals: PeriodTotals) {
    const [wonValue, openValue, wonByOwner] = await Promise.all([
      this.leadStats.wonValue(crmId, period),
      this.leadStats.openValue(crmId),
      this.leadStats.wonByOwner(crmId, period),
    ])
    const owners = await this.users.findByIds(wonByOwner.map((row) => row.key))
    const ownerNames = new Map(owners.map((owner) => [owner.id, owner.name]))
    return salesSummaryOf({ totals, wonValue, openValue, wonByOwner, ownerNames })
  }

  private async activityOf(crmId: string, { period, now }: DashboardScope) {
    const [logged, overdueTasks] = await Promise.all([
      this.activityStats.loggedInPeriod(crmId, period),
      this.activityStats.overdueTasks(crmId, now),
    ])
    return { ...logged, overdueTasks }
  }

  private async openLeadsByStage(crmId: string) {
    const [stages, counts] = await Promise.all([this.stages.listByCrm(crmId), this.leadStats.openByStage(crmId)])
    const countOf = new Map(counts.map(({ key, count }) => [key, count]))
    return [...stages]
      .sort((first, second) => first.order - second.order)
      .map(({ id, name }) => ({ stageId: id, name, count: countOf.get(id) ?? 0 }))
  }
}

export { CrmDashboardService }
