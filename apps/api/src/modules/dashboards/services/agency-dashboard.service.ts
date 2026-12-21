import { Inject, Injectable } from '@nestjs/common'
import { REPORT_TIME_ZONE } from '@/core/time/report-time-zone'
import { leadCostsOf, monthlyRevenueOf } from '@/modules/dashboards/helpers/agency-money.helper'
import { mergeMetrics } from '@/modules/dashboards/helpers/merge-metrics.helper'
import { CrmMetricsService } from '@/modules/dashboards/services/crm-metrics.service'
import { type DashboardRequest, scopeOf } from '@/modules/dashboards/helpers/period.helper'
import { type Organization, OrganizationRepository } from '@/modules/workspaces'

const PAGE_SIZE = 100

@Injectable()
class AgencyDashboardService {
  constructor(
    private readonly crmMetrics: CrmMetricsService,
    private readonly organizations: OrganizationRepository,
    @Inject(REPORT_TIME_ZONE) private readonly timeZone: string,
  ) {}

  async get(agencyId: string, request: DashboardRequest) {
    const scope = scopeOf(request, this.timeZone)
    const crms = await this.crmsOf(agencyId)
    const metrics = await Promise.all(crms.map((crm) => this.crmMetrics.forCrm(crm, scope)))
    const active = crms.filter((crm) => crm.status === 'active').length

    return {
      ...scope,
      ...mergeMetrics(metrics),
      crmCounts: { total: crms.length, active, paused: crms.length - active },
      monthlyRevenue: monthlyRevenueOf(metrics),
      crms: metrics.map((crmMetrics) => ({ ...crmMetrics, costs: leadCostsOf(crmMetrics) })),
      alerts: metrics.flatMap(({ alerts }) => alerts),
    }
  }

  private async crmsOf(agencyId: string) {
    const crms: Organization[] = []
    for (let page = 1; ; page++) {
      const { items, total } = await this.organizations.searchCrmsOfAgency(agencyId, { page, pageSize: PAGE_SIZE })
      crms.push(...items)
      if (crms.length >= total || items.length === 0) return crms
    }
  }
}

export { AgencyDashboardService }
