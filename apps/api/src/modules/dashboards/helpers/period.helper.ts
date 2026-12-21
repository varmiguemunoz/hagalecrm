import type { DashboardQuery } from '@hagalecrm/shared'
import type { Granularity, Period } from '@/modules/leads'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_DAILY_DAYS = 35
const MAX_WEEKLY_DAYS = 190

interface DashboardRequest {
  period: Period
  timeZone?: string
  now: Date
}

interface DashboardScope {
  period: Period
  granularity: Granularity
  timeZone: string
  now: Date
}

function requestOf({ from, to, timeZone }: DashboardQuery): DashboardRequest {
  return { period: { from: new Date(from), to: new Date(to) }, timeZone, now: new Date() }
}

function scopeOf({ period, timeZone, now }: DashboardRequest, defaultTimeZone: string): DashboardScope {
  return { period, granularity: granularityFor(period.from, period.to), timeZone: timeZone ?? defaultTimeZone, now }
}

function granularityFor(from: Date, to: Date): Granularity {
  const days = (to.getTime() - from.getTime()) / DAY_MS
  if (days <= MAX_DAILY_DAYS) return 'day'
  return days <= MAX_WEEKLY_DAYS ? 'week' : 'month'
}

export { type DashboardRequest, type DashboardScope, requestOf, scopeOf, granularityFor }
