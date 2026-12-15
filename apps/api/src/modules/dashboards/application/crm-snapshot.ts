import {
  alertsFor,
  granularityFor,
  guaranteeStatus,
  INTAKE_ERRORS_WINDOW_MS,
  monthSoFar,
  UNATTENDED_AFTER_MS,
} from '@/modules/dashboards/domain/dashboard-math'
import { fillSeries } from '@/modules/dashboards/domain/series-buckets'
import type { CrmInfo, DashboardSources } from '@/modules/dashboards/ports/dashboard-sources'
import type { LeadStats, Granularity, Period } from '@/modules/leads'

export interface SnapshotPorts {
  stats: LeadStats
  sources: DashboardSources
  timeZone: string
}

const TOP_KEYS = 8

export interface SnapshotScope {
  period: Period
  granularity: Granularity
  timeZone: string
  now: Date
}

export async function crmSnapshot(ports: SnapshotPorts, crm: CrmInfo, scope: SnapshotScope) {
  const { stats, sources } = ports
  const { period, granularity, timeZone, now } = scope
  const month = monthSoFar(now)
  const unattendedBefore = new Date(now.getTime() - UNATTENDED_AFTER_MS)

  const [
    totals,
    minutes,
    series,
    bySource,
    byCampaign,
    discardReasons,
    byStatus,
    lastLeadAt,
    agreement,
    monthTotals,
    intakeErrors,
    intakeErrorsToday,
  ] = await Promise.all([
    stats.totals(crm.id, period, unattendedBefore),
    stats.firstContactMinutes(crm.id, period),
    stats.series(crm.id, period, granularity, timeZone),
    stats.countBy(crm.id, period, 'source'),
    stats.countBy(crm.id, period, 'campaign'),
    stats.countBy(crm.id, period, 'discard.category'),
    stats.countBy(crm.id, period, 'status'),
    stats.lastLeadAt(crm.id),
    sources.agreement(crm.id),
    stats.totals(crm.id, month, unattendedBefore),
    sources.intakeErrors(crm.id, period.from),
    sources.intakeErrors(crm.id, new Date(now.getTime() - INTAKE_ERRORS_WINDOW_MS)),
  ])

  const guarantee = agreement ? guaranteeStatus(agreement.guaranteedLeadsPerMonth, monthTotals.delivered, now) : null
  const alerts = alertsFor(
    {
      crmId: crm.id,
      crmName: crm.name,
      isActive: crm.status === 'active',
      guarantee,
      lastLeadAt,
      unattended: totals.unattended,
      intakeErrors: intakeErrorsToday,
    },
    now,
  )

  return {
    crm,
    totals,
    minutes,
    series: fillSeries(series, period, granularity, timeZone),
    bySource: bySource.slice(0, TOP_KEYS),
    byCampaign: byCampaign.slice(0, TOP_KEYS),
    discardReasons,
    byStatus,
    lastLeadAt,
    agreement,
    monthDelivered: monthTotals.delivered,
    monthQualified: monthTotals.qualified,
    guarantee,
    intakeErrors,
    alerts,
  }
}

export type CrmSnapshot = Awaited<ReturnType<typeof crmSnapshot>>

export interface DashboardRequest {
  period: Period
  timeZone?: string
  now: Date
}

export function scopeOf({ period, timeZone, now }: DashboardRequest, defaultTimeZone: string): SnapshotScope {
  return { period, granularity: granularityFor(period.from, period.to), timeZone: timeZone ?? defaultTimeZone, now }
}
