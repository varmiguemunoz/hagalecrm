import type { CrmDashboard } from '@hagalecrm/shared'
import type { CrmDashboardService } from '@/modules/dashboards/services/crm-dashboard.service'
import { formatDiscardReasons, formatSeries, knownCounts } from '@/modules/dashboards/helpers/response-format.helper'

type CrmDashboardResult = Awaited<ReturnType<CrmDashboardService['get']>>

const LEAD_STATUSES = ['open', 'won', 'lost', 'discarded'] as const

function toCrmDashboard(result: CrmDashboardResult, showGuarantee: boolean): CrmDashboard {
  const { period, granularity, timeZone, metrics, byStage, firstContact } = result
  return {
    from: period.from.toISOString(),
    to: period.to.toISOString(),
    timeZone,
    granularity,
    totals: metrics.totals,
    firstContact,
    guarantee: showGuarantee ? metrics.guarantee : null,
    series: formatSeries(metrics.series),
    byStatus: knownCounts(LEAD_STATUSES, metrics.byStatus),
    byStage,
    bySource: metrics.bySource,
    byCampaign: metrics.byCampaign,
    discardReasons: formatDiscardReasons(metrics.discardReasons),
    lastLeadAt: metrics.lastLeadAt?.toISOString() ?? null,
    intakeErrors: metrics.intakeErrors,
    alerts: metrics.alerts.filter((alert) => showGuarantee || alert.kind !== 'below_guarantee_pace'),
  }
}

export { toCrmDashboard }
