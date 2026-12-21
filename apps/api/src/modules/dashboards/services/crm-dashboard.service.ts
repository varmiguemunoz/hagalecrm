import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '@/core/errors/domain-error'
import { REPORT_TIME_ZONE } from '@/core/time/report-time-zone'
import { CrmMetricsService } from '@/modules/dashboards/services/crm-metrics.service'
import { firstContactStats } from '@/modules/dashboards/helpers/first-contact.helper'
import { type DashboardRequest, scopeOf } from '@/modules/dashboards/helpers/period.helper'
import { LeadStatsRepository } from '@/modules/leads'
import { StageRepository } from '@/modules/pipelines'
import { OrganizationRepository } from '@/modules/workspaces'

@Injectable()
class CrmDashboardService {
  constructor(
    private readonly crmMetrics: CrmMetricsService,
    private readonly organizations: OrganizationRepository,
    private readonly stages: StageRepository,
    private readonly leadStats: LeadStatsRepository,
    @Inject(REPORT_TIME_ZONE) private readonly timeZone: string,
  ) {}

  async get(crmId: string, request: DashboardRequest) {
    const crm = await this.organizations.findById(crmId)
    if (crm?.type !== 'crm') throw new DomainError('NOT_FOUND', 'CRM not found')

    const scope = scopeOf(request, this.timeZone)
    const [metrics, byStage] = await Promise.all([this.crmMetrics.forCrm(crm, scope), this.openLeadsByStage(crmId)])
    return { ...scope, metrics, byStage, firstContact: firstContactStats(metrics.firstContactMinutes) }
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
