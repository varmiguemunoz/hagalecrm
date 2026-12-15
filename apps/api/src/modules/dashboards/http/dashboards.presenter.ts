import type { AgencyDashboard, CrmDashboard, PeriodTotals } from '@hagalecrm/shared'
import type { GetAgencyDashboard } from '@/modules/dashboards/application/get-agency-dashboard'
import type { GetCrmDashboard } from '@/modules/dashboards/application/get-crm-dashboard'
import type { SeriesPoint } from '@/modules/leads'

type CrmResult = Awaited<ReturnType<GetCrmDashboard['execute']>>
type AgencyResult = Awaited<ReturnType<GetAgencyDashboard['execute']>>

const iso = (date: Date) => date.toISOString()
const seriesOf = (series: SeriesPoint[]) => series.map((point) => ({ ...point, bucket: iso(point.bucket) }))

const LEAD_STATUSES = ['open', 'won', 'lost', 'discarded'] as const
const DISCARD_CATEGORIES = ['invalid', 'duplicate', 'spam', 'not_interested', 'unreachable', 'other'] as const

function knownCounts<Key extends string>(keys: readonly Key[], counts: { key: string; count: number }[]) {
  return counts.flatMap(({ key, count }) => {
    const known = keys.find((candidate) => candidate === key)
    return known ? [{ key: known, count }] : []
  })
}

export function toCrmDashboard(
  { period, granularity, timeZone, snapshot, byStage, firstContact }: CrmResult,
  showGuarantee: boolean,
): CrmDashboard {
  return {
    from: iso(period.from),
    to: iso(period.to),
    timeZone,
    granularity,
    totals: snapshot.totals satisfies PeriodTotals,
    firstContact,
    guarantee: showGuarantee ? snapshot.guarantee : null,
    series: seriesOf(snapshot.series),
    byStatus: knownCounts(LEAD_STATUSES, snapshot.byStatus),
    byStage,
    bySource: snapshot.bySource,
    byCampaign: snapshot.byCampaign,
    discardReasons: knownCounts(DISCARD_CATEGORIES, snapshot.discardReasons),
    lastLeadAt: snapshot.lastLeadAt ? iso(snapshot.lastLeadAt) : null,
    intakeErrors: snapshot.intakeErrors,
    alerts: snapshot.alerts.filter((alert) => showGuarantee || alert.kind !== 'below_guarantee_pace'),
  }
}

export function toAgencyDashboard(result: AgencyResult): AgencyDashboard {
  return {
    from: iso(result.period.from),
    to: iso(result.period.to),
    timeZone: result.timeZone,
    granularity: result.granularity,
    crmCounts: result.crmCounts,
    monthlyRevenue: result.monthlyRevenue.flatMap(({ currency, amountCents }) =>
      currency === 'USD' || currency === 'COP' || currency === 'MXN' ? [{ currency, amountCents }] : [],
    ),
    totals: result.totals,
    firstContact: result.firstContact,
    series: seriesOf(result.series),
    bySource: result.bySource,
    byCampaign: result.byCampaign,
    discardReasons: knownCounts(DISCARD_CATEGORIES, result.discardReasons),
    crms: result.rows.map((row) => ({
      crmId: row.crm.id,
      name: row.crm.name,
      status: row.crm.status,
      totals: row.totals,
      guarantee: row.guarantee,
      costPerLeadCents: row.costPerLeadCents,
      costPerQualifiedCents: row.costPerQualifiedCents,
      currency: row.currency,
      lastLeadAt: row.lastLeadAt ? iso(row.lastLeadAt) : null,
      intakeErrors: row.intakeErrors,
    })),
    alerts: result.alerts,
  }
}
