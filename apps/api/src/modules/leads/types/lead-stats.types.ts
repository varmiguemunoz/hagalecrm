interface PeriodSummary {
  received: number
  delivered: number
  contacted: number
  qualified: number
  won: number
  pending: number
}

interface PeriodTotals extends PeriodSummary {
  invalid: number
  duplicates: number
  lost: number
  unattended: number
}

type Granularity = 'day' | 'week' | 'month'

type CountField = 'status' | 'source' | 'campaign' | 'discard.category'

interface SeriesPoint {
  bucket: Date
  received: number
  delivered: number
  won: number
}

interface CountByKey {
  key: string
  count: number
}

interface MoneyTotal {
  currency: string
  amountCents: number
  count: number
}

interface Period {
  from: Date
  to: Date
}

export type { CountByKey, CountField, Granularity, MoneyTotal, Period, PeriodSummary, PeriodTotals, SeriesPoint }
