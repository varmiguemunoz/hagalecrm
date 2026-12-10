import type { PeriodTotals, CountByKey, Granularity } from '@hagalecrm/shared'
import type { FunnelStep } from '@/modules/dashboards/types/dashboards.types'
import type { Locale } from '@/modules/core/types/i18n.types'
import { formatMonth, formatShortDate } from '@/modules/core/lib/format'

const NICE_STEPS = [1, 2, 2.5, 5, 10]
const MIN_SCALE = 4

export function niceCeiling(value: number) {
  if (value <= MIN_SCALE) return MIN_SCALE
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = NICE_STEPS.find((candidate) => candidate * magnitude >= value) ?? 10
  return step * magnitude
}

export function shareOf(part: number, whole: number) {
  return whole > 0 ? part / whole : 0
}

export function funnelOf(totals: PeriodTotals) {
  const steps: FunnelStep[] = ['received', 'delivered', 'contacted', 'qualified', 'won']
  return steps.map((step) => ({ key: step, count: totals[step] }))
}

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR

export function durationParts(minutes: number) {
  if (minutes < MINUTES_PER_HOUR) return { unit: 'minutes', value: Math.round(minutes) } as const
  if (minutes < MINUTES_PER_DAY) return { unit: 'hours', value: Math.round((minutes / MINUTES_PER_HOUR) * 10) / 10 } as const
  return { unit: 'days', value: Math.round((minutes / MINUTES_PER_DAY) * 10) / 10 } as const
}

export const asItems = (counts: CountByKey[]) => counts.map(({ key, count }) => ({ key, label: key, count }))

export const asPercent = (share: number) => `${Math.min(share, 1) * 100}%`

export function bucketLabel(bucket: string, granularity: Granularity, locale: Locale, timeZone: string) {
  return granularity === 'month' ? formatMonth(bucket, locale, timeZone) : formatShortDate(bucket, locale, timeZone)
}
