import type { CrmMetrics } from '@/modules/dashboards/services/crm-metrics.service'
import { firstContactStats } from '@/modules/dashboards/helpers/first-contact.helper'
import type { CountByKey, PeriodTotals, SeriesPoint } from '@/modules/leads'

const TOP_KEYS = 8

function mergeMetrics(crms: CrmMetrics[]) {
  return {
    totals: sumTotals(crms.map((crm) => crm.totals)),
    firstContact: firstContactStats(crms.flatMap((crm) => crm.firstContactMinutes)),
    series: mergeSeries(crms.map((crm) => crm.series)),
    bySource: mergeCounts(
      crms.map((crm) => crm.bySource),
      TOP_KEYS,
    ),
    byCampaign: mergeCounts(
      crms.map((crm) => crm.byCampaign),
      TOP_KEYS,
    ),
    discardReasons: mergeCounts(
      crms.map((crm) => crm.discardReasons),
      TOP_KEYS,
    ),
  }
}

function sumTotals(list: PeriodTotals[]): PeriodTotals {
  const total = (key: keyof PeriodTotals) => list.reduce((sum, totals) => sum + totals[key], 0)
  return {
    received: total('received'),
    delivered: total('delivered'),
    invalid: total('invalid'),
    duplicates: total('duplicates'),
    contacted: total('contacted'),
    qualified: total('qualified'),
    won: total('won'),
    lost: total('lost'),
    pending: total('pending'),
    unattended: total('unattended'),
  }
}

function mergeCounts(lists: CountByKey[][], limit: number): CountByKey[] {
  const counts = new Map<string, number>()
  for (const { key, count } of lists.flat()) counts.set(key, (counts.get(key) ?? 0) + count)
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((first, second) => second.count - first.count || first.key.localeCompare(second.key))
    .slice(0, limit)
}

function mergeSeries(lists: SeriesPoint[][]): SeriesPoint[] {
  const buckets = new Map<number, SeriesPoint>()
  for (const point of lists.flat()) {
    const current = buckets.get(point.bucket.getTime())
    buckets.set(point.bucket.getTime(), {
      bucket: point.bucket,
      received: (current?.received ?? 0) + point.received,
      delivered: (current?.delivered ?? 0) + point.delivered,
      won: (current?.won ?? 0) + point.won,
    })
  }
  return [...buckets.values()].sort((first, second) => first.bucket.getTime() - second.bucket.getTime())
}

export { mergeMetrics, sumTotals, mergeCounts, mergeSeries }
