import { firstContactStats, granularityFor, mergeCounts, mergeSeries, sumTotals } from '@/modules/dashboards/domain/dashboard-math'
import type { CrmInfo } from '@/modules/dashboards/domain/dashboard-sources'
import type { Period } from '@/modules/leads/domain/lead-stats'
import { DomainError } from '@/shared/domain/domain-error'
import { type CrmSnapshot, crmSnapshot, type SnapshotPorts, type SnapshotScope } from './crm-snapshot'

export interface DashboardRequest {
  period: Period
  timeZone?: string
  now: Date
}

const TOP_KEYS = 8

export class GetCrmDashboard {
  constructor(private readonly ports: SnapshotPorts) {}

  async execute(crmId: string, request: DashboardRequest) {
    const crm = await this.ports.sources.crm(crmId)
    if (!crm) throw new DomainError('NOT_FOUND', 'CRM not found')

    const scope = scopeOf(request, this.ports.timeZone)
    const [snapshot, stages, openByStage] = await Promise.all([
      crmSnapshot(this.ports, crm, scope),
      this.ports.sources.stages(crmId),
      this.ports.stats.openByStage(crmId),
    ])
    const openCounts = new Map(openByStage.map(({ key, count }) => [key, count]))
    const byStage = stages.map((stage) => ({ stageId: stage.id, name: stage.name, count: openCounts.get(stage.id) ?? 0 }))

    return { ...scope, snapshot, byStage, firstContact: firstContactStats(snapshot.minutes) }
  }
}

function scopeOf({ period, timeZone, now }: DashboardRequest, defaultTimeZone: string): SnapshotScope {
  return { period, granularity: granularityFor(period.from, period.to), timeZone: timeZone ?? defaultTimeZone, now }
}

function costPer(spendCents: number, count: number) {
  return count > 0 ? Math.round(spendCents / count) : null
}

function revenueOf(snapshots: CrmSnapshot[]) {
  const byCurrency = new Map<string, number>()
  for (const { crm, agreement } of snapshots) {
    if (crm.status !== 'active' || !agreement) continue
    byCurrency.set(agreement.currency, (byCurrency.get(agreement.currency) ?? 0) + agreement.monthlyPriceCents)
  }
  return [...byCurrency.entries()].map(([currency, amountCents]) => ({ currency, amountCents }))
}

function rowOf(snapshot: CrmSnapshot) {
  const { crm, totals, guarantee, agreement, monthDelivered, monthQualified, lastLeadAt, intakeErrors } = snapshot
  return {
    crm,
    totals,
    guarantee,
    costPerLeadCents: agreement ? costPer(agreement.adSpendCents, monthDelivered) : null,
    costPerQualifiedCents: agreement ? costPer(agreement.adSpendCents, monthQualified) : null,
    currency: agreement?.currency ?? null,
    lastLeadAt,
    intakeErrors,
  }
}

export class GetAgencyDashboard {
  constructor(private readonly ports: SnapshotPorts) {}

  async execute(agencyId: string, request: DashboardRequest) {
    const crms: CrmInfo[] = await this.ports.sources.agencyCrms(agencyId)
    const scope = scopeOf(request, this.ports.timeZone)
    const snapshots = await Promise.all(crms.map((crm) => crmSnapshot(this.ports, crm, scope)))
    const active = crms.filter((crm) => crm.status === 'active').length

    return {
      ...scope,
      crmCounts: { total: crms.length, active, paused: crms.length - active },
      monthlyRevenue: revenueOf(snapshots),
      totals: sumTotals(snapshots.map((snapshot) => snapshot.totals)),
      firstContact: firstContactStats(snapshots.flatMap((snapshot) => snapshot.minutes)),
      series: mergeSeries(snapshots.map((snapshot) => snapshot.series)),
      bySource: mergeCounts(
        snapshots.map((snapshot) => snapshot.bySource),
        TOP_KEYS,
      ),
      byCampaign: mergeCounts(
        snapshots.map((snapshot) => snapshot.byCampaign),
        TOP_KEYS,
      ),
      discardReasons: mergeCounts(
        snapshots.map((snapshot) => snapshot.discardReasons),
        TOP_KEYS,
      ),
      rows: snapshots.map(rowOf),
      alerts: snapshots.flatMap((snapshot) => snapshot.alerts),
    }
  }
}
