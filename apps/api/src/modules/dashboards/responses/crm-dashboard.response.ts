import type { CrmDashboard, Currency, Role } from '@hagalecrm/shared'
import { visibleBlocks } from '@/modules/dashboards/helpers/dashboard-blocks.helper'
import type { CrmDashboardService } from '@/modules/dashboards/services/crm-dashboard.service'
import { formatDiscardReasons, formatSeries, knownCounts } from '@/modules/dashboards/helpers/response-format.helper'

type CrmDashboardResult = Awaited<ReturnType<CrmDashboardService['get']>>

const LEAD_STATUSES = ['open', 'won', 'lost', 'discarded'] as const

type SalesResult = NonNullable<CrmDashboardResult['sales']>

function toSales(sales: SalesResult): NonNullable<CrmDashboard['sales']> {
  const money = (rows: { currency: string; amountCents: number }[]) =>
    rows.map(({ currency, amountCents }) => ({ currency: currency as Currency, amountCents }))
  return { ...sales, wonValue: money(sales.wonValue), pipelineValue: money(sales.pipelineValue), averageTicket: money(sales.averageTicket) }
}

function toCrmDashboard(result: CrmDashboardResult, role: Role, showGuarantee: boolean): CrmDashboard {
  const { period, granularity, timeZone, metrics, byStage, firstContact } = result
  return {
    blocks: visibleBlocks(role, result.blocks),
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
    sales: result.sales ? toSales(result.sales) : null,
    activity: result.activity,
  }
}

export { toCrmDashboard }
