import { Injectable } from '@nestjs/common'
import { alertsFor, INTAKE_ERRORS_WINDOW_MS, UNATTENDED_AFTER_MS } from '@/modules/dashboards/helpers/alerts.helper'
import { guaranteeStatus, monthSoFar } from '@/modules/dashboards/helpers/guarantee.helper'
import type { DashboardScope } from '@/modules/dashboards/helpers/period.helper'
import { fillSeries } from '@/modules/dashboards/helpers/series-buckets.helper'
import { IntakeEventRepository } from '@/modules/intake'
import { LeadStatsRepository } from '@/modules/leads'
import { CrmAgreementRepository, type Organization } from '@/modules/workspaces'

type CrmMetrics = Awaited<ReturnType<CrmMetricsService['forCrm']>>

@Injectable()
class CrmMetricsService {
  constructor(
    private readonly leadStats: LeadStatsRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly intakeEvents: IntakeEventRepository,
  ) {}

  async forCrm(crm: Organization, scope: DashboardScope) {
    const { period, now } = scope
    const [leads, monthTotals, agreement, intakeErrors, recentIntakeErrors] = await Promise.all([
      this.leadMetrics(crm.id, scope),
      this.leadStats.totals(crm.id, monthSoFar(now), unattendedBefore(now)),
      this.agreements.findByCrm(crm.id),
      this.intakeEvents.countErrors(crm.id, period.from),
      this.intakeEvents.countErrors(crm.id, new Date(now.getTime() - INTAKE_ERRORS_WINDOW_MS)),
    ])
    const guarantee = agreement ? guaranteeStatus(agreement.guaranteedLeadsPerMonth, monthTotals.delivered, now) : null
    const alerts = alertsFor(
      {
        crmId: crm.id,
        crmName: crm.name,
        isActive: crm.status === 'active',
        guarantee,
        lastLeadAt: leads.lastLeadAt,
        unattended: leads.totals.unattended,
        intakeErrors: recentIntakeErrors,
      },
      now,
    )

    return { crm, ...leads, monthTotals, agreement, guarantee, intakeErrors, alerts }
  }

  private async leadMetrics(crmId: string, { period, granularity, timeZone, now }: DashboardScope) {
    const [totals, firstContactMinutes, series, bySource, byCampaign, discardReasons, byStatus, lastLeadAt] = await Promise.all([
      this.leadStats.totals(crmId, period, unattendedBefore(now)),
      this.leadStats.firstContactMinutes(crmId, period),
      this.leadStats.series(crmId, period, granularity, timeZone),
      this.leadStats.countBy(crmId, period, 'source'),
      this.leadStats.countBy(crmId, period, 'campaign'),
      this.leadStats.countBy(crmId, period, 'discard.category'),
      this.leadStats.countBy(crmId, period, 'status'),
      this.leadStats.lastLeadAt(crmId),
    ])
    const filledSeries = fillSeries(series, period, granularity, timeZone)

    return { totals, firstContactMinutes, series: filledSeries, bySource, byCampaign, discardReasons, byStatus, lastLeadAt }
  }
}

function unattendedBefore(now: Date) {
  return new Date(now.getTime() - UNATTENDED_AFTER_MS)
}

export { type CrmMetrics, CrmMetricsService }
