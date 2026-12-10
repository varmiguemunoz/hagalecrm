import type { CountByKey, Granularity, PeriodTotals, SeriesPoint } from '@/modules/leads/domain/lead-stats'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_DAILY_DAYS = 35
const MAX_WEEKLY_DAYS = 190
const FIVE_MINUTES = 5
const DAY_IN_MINUTES = 24 * 60
const PACE_TOLERANCE = 0.9
const UNATTENDED_LIMIT = 5
const SILENCE_MS = 48 * 60 * 60 * 1000
const INTAKE_ERROR_LIMIT = 5

export const UNATTENDED_AFTER_MS = DAY_MS
export const INTAKE_ERRORS_WINDOW_MS = DAY_MS

export type AlertKind = 'below_guarantee_pace' | 'no_leads_48h' | 'unattended_leads' | 'intake_errors'

export interface Alert {
  kind: AlertKind
  crmId: string
  crmName: string
  value: number
}

export interface GuaranteeStatus {
  guaranteedLeadsPerMonth: number
  deliveredThisMonth: number
  projectedThisMonth: number
  expectedSoFar: number
  isBelowPace: boolean
}

export function granularityFor(from: Date, to: Date): Granularity {
  const days = (to.getTime() - from.getTime()) / DAY_MS
  if (days <= MAX_DAILY_DAYS) return 'day'
  return days <= MAX_WEEKLY_DAYS ? 'week' : 'month'
}

export function monthSoFar(now: Date) {
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const daysInMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate()
  const elapsedDays = Math.max((now.getTime() - from.getTime()) / DAY_MS, 1 / 24)
  return { from, to: now, daysInMonth, elapsedDays }
}

export function guaranteeStatus(guaranteedLeadsPerMonth: number, deliveredThisMonth: number, now: Date): GuaranteeStatus {
  const { daysInMonth, elapsedDays } = monthSoFar(now)
  const expectedSoFar = Math.round((guaranteedLeadsPerMonth * elapsedDays) / daysInMonth)
  return {
    guaranteedLeadsPerMonth,
    deliveredThisMonth,
    projectedThisMonth: Math.round((deliveredThisMonth / elapsedDays) * daysInMonth),
    expectedSoFar,
    isBelowPace: deliveredThisMonth < expectedSoFar * PACE_TOLERANCE,
  }
}

export function firstContactStats(minutes: number[]) {
  const sorted = [...minutes].sort((first, second) => first - second)
  const middle = Math.floor(sorted.length / 2)
  const median = sorted.length === 0 ? null : sorted.length % 2 ? sorted[middle] : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2

  return {
    medianMinutes: median === null || median === undefined ? null : Math.round(median),
    within5Minutes: sorted.filter((value) => value <= FIVE_MINUTES).length,
    within24Hours: sorted.filter((value) => value <= DAY_IN_MINUTES).length,
    contacted: sorted.length,
  }
}

export function sumTotals(list: PeriodTotals[]): PeriodTotals {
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

export function mergeCounts(lists: CountByKey[][], limit: number): CountByKey[] {
  const counts = new Map<string, number>()
  for (const { key, count } of lists.flat()) counts.set(key, (counts.get(key) ?? 0) + count)
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((first, second) => second.count - first.count || first.key.localeCompare(second.key))
    .slice(0, limit)
}

export function mergeSeries(lists: SeriesPoint[][]): SeriesPoint[] {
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

export interface AlertFacts {
  crmId: string
  crmName: string
  isActive: boolean
  guarantee: GuaranteeStatus | null
  lastLeadAt: Date | null
  unattended: number
  intakeErrors: number
}

export function alertsFor(facts: AlertFacts, now: Date): Alert[] {
  const { crmId, crmName, isActive, guarantee, lastLeadAt, unattended, intakeErrors } = facts
  if (!isActive) return []

  const alert = (kind: AlertKind, value: number): Alert => ({ kind, crmId, crmName, value })
  const silentSince = lastLeadAt ? now.getTime() - lastLeadAt.getTime() : null
  const isSilent = silentSince === null ? guarantee !== null : silentSince > SILENCE_MS
  const hoursSilent = silentSince === null ? 0 : Math.floor(silentSince / (60 * 60 * 1000))

  return [
    guarantee?.isBelowPace ? alert('below_guarantee_pace', guarantee.deliveredThisMonth) : null,
    isSilent ? alert('no_leads_48h', hoursSilent) : null,
    unattended > UNATTENDED_LIMIT ? alert('unattended_leads', unattended) : null,
    intakeErrors >= INTAKE_ERROR_LIMIT ? alert('intake_errors', intakeErrors) : null,
  ].filter((item) => item !== null)
}
