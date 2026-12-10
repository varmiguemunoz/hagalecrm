export const LEAD_STATS = Symbol('LeadStats')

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

export interface LeadStats {
  summary(crmId: string, from: Date, to: Date): Promise<PeriodSummary>
  totals(crmId: string, period: Period, unattendedBefore: Date): Promise<PeriodTotals>
  firstContactMinutes(crmId: string, period: Period): Promise<number[]>
  series(crmId: string, period: Period, granularity: Granularity, timeZone: string): Promise<SeriesPoint[]>
  countBy(crmId: string, period: Period, field: CountField): Promise<CountByKey[]>
  openByStage(crmId: string): Promise<CountByKey[]>
  lastLeadAt(crmId: string): Promise<Date | null>
}
