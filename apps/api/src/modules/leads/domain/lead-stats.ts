export interface PeriodSummary {
  received: number
  delivered: number
  contacted: number
  qualified: number
  won: number
  pending: number
}

export interface PeriodTotals extends PeriodSummary {
  invalid: number
  duplicates: number
  lost: number
  unattended: number
}

export type Granularity = 'day' | 'week' | 'month'

export type CountField = 'status' | 'source' | 'campaign' | 'discard.category'

export interface SeriesPoint {
  bucket: Date
  received: number
  delivered: number
  won: number
}

export interface CountByKey {
  key: string
  count: number
}

export interface Period {
  from: Date
  to: Date
}
