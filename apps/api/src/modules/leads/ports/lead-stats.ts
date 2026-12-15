import type {
  CountByKey,
  CountField,
  Granularity,
  Period,
  PeriodSummary,
  PeriodTotals,
  SeriesPoint,
} from '@/modules/leads/domain/lead-stats'

export const LEAD_STATS = Symbol('LeadStats')

export interface LeadStats {
  summary(crmId: string, from: Date, to: Date): Promise<PeriodSummary>
  totals(crmId: string, period: Period, unattendedBefore: Date): Promise<PeriodTotals>
  firstContactMinutes(crmId: string, period: Period): Promise<number[]>
  series(crmId: string, period: Period, granularity: Granularity, timeZone: string): Promise<SeriesPoint[]>
  countBy(crmId: string, period: Period, field: CountField): Promise<CountByKey[]>
  openByStage(crmId: string): Promise<CountByKey[]>
  lastLeadAt(crmId: string): Promise<Date | null>
}
