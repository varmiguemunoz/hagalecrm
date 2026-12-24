import { z } from 'zod'
import { currencySchema } from './agreement.contract.js'
import { dashboardBlockSchema } from './dashboard-block.contract.js'
import { isoDateSchema } from './date.contract.js'
import { discardCategorySchema, leadStatusSchema } from './lead.contract.js'
import { objectIdSchema } from './pagination.contract.js'

const MAX_PERIOD_DAYS = 366
const DAY_MS = 24 * 60 * 60 * 1000

function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const timeZoneSchema = z
  .string()
  .max(64)
  .refine(isTimeZone, { params: { reason: 'invalidTimeZone' } })

export const granularitySchema = z.enum(['day', 'week', 'month'])

export const dashboardQuerySchema = z
  .object({ from: isoDateSchema, to: isoDateSchema, timeZone: timeZoneSchema.optional() })
  .refine(({ from, to }) => new Date(from) < new Date(to), { params: { reason: 'periodOrder' } })
  .refine(({ from, to }) => new Date(to).getTime() - new Date(from).getTime() <= MAX_PERIOD_DAYS * DAY_MS, {
    params: { reason: 'periodTooLong' },
  })

export const periodTotalsSchema = z.object({
  received: z.number().int(),
  delivered: z.number().int(),
  invalid: z.number().int(),
  duplicates: z.number().int(),
  contacted: z.number().int(),
  qualified: z.number().int(),
  won: z.number().int(),
  lost: z.number().int(),
  pending: z.number().int(),
  unattended: z.number().int(),
})

export const firstContactSchema = z.object({
  medianMinutes: z.number().nullable(),
  within5Minutes: z.number().int(),
  within24Hours: z.number().int(),
  contacted: z.number().int(),
})

export const guaranteeSchema = z.object({
  guaranteedLeadsPerMonth: z.number().int(),
  deliveredThisMonth: z.number().int(),
  projectedThisMonth: z.number().int(),
  expectedSoFar: z.number().int(),
  isBelowPace: z.boolean(),
})

export const alertKindSchema = z.enum(['below_guarantee_pace', 'no_leads_48h', 'unattended_leads', 'intake_errors'])

export const dashboardAlertSchema = z.object({
  kind: alertKindSchema,
  crmId: objectIdSchema,
  crmName: z.string(),
  value: z.number(),
})

export const seriesPointSchema = z.object({
  bucket: isoDateSchema,
  received: z.number().int(),
  delivered: z.number().int(),
  won: z.number().int(),
})

export const countByKeySchema = z.object({ key: z.string(), count: z.number().int() })

export const moneyByCurrencySchema = z.object({ currency: currencySchema, amountCents: z.number().int() })

export const salesSummarySchema = z.object({
  wonValue: z.array(moneyByCurrencySchema),
  pipelineValue: z.array(moneyByCurrencySchema),
  averageTicket: z.array(moneyByCurrencySchema),
  winRate: z.number().nullable(),
  wonByOwner: z.array(z.object({ ownerId: z.string().nullable(), name: z.string().nullable(), count: z.number().int() })),
})

export const activitySummarySchema = z.object({
  calls: z.number().int(),
  meetings: z.number().int(),
  overdueTasks: z.number().int(),
})

export const crmDashboardSchema = z.object({
  blocks: z.array(dashboardBlockSchema),
  from: isoDateSchema,
  to: isoDateSchema,
  timeZone: z.string(),
  granularity: granularitySchema,
  totals: periodTotalsSchema,
  firstContact: firstContactSchema,
  guarantee: guaranteeSchema.nullable(),
  series: z.array(seriesPointSchema),
  byStatus: z.array(countByKeySchema.extend({ key: leadStatusSchema })),
  byStage: z.array(z.object({ stageId: objectIdSchema, name: z.string(), count: z.number().int() })),
  bySource: z.array(countByKeySchema),
  byCampaign: z.array(countByKeySchema),
  discardReasons: z.array(countByKeySchema.extend({ key: discardCategorySchema })),
  lastLeadAt: isoDateSchema.nullable(),
  intakeErrors: z.number().int(),
  alerts: z.array(dashboardAlertSchema),
  sales: salesSummarySchema.nullable(),
  activity: activitySummarySchema.nullable(),
})

export const agencyCrmRowSchema = z.object({
  crmId: objectIdSchema,
  name: z.string(),
  status: z.enum(['active', 'inactive']),
  totals: periodTotalsSchema,
  guarantee: guaranteeSchema.nullable(),
  costPerLeadCents: z.number().int().nullable(),
  costPerQualifiedCents: z.number().int().nullable(),
  currency: currencySchema.nullable(),
  lastLeadAt: isoDateSchema.nullable(),
  intakeErrors: z.number().int(),
})

export const agencyDashboardSchema = z.object({
  from: isoDateSchema,
  to: isoDateSchema,
  timeZone: z.string(),
  granularity: granularitySchema,
  crmCounts: z.object({ total: z.number().int(), active: z.number().int(), paused: z.number().int() }),
  monthlyRevenue: z.array(moneyByCurrencySchema),
  totals: periodTotalsSchema,
  firstContact: firstContactSchema,
  series: z.array(seriesPointSchema),
  bySource: z.array(countByKeySchema),
  byCampaign: z.array(countByKeySchema),
  discardReasons: z.array(countByKeySchema.extend({ key: discardCategorySchema })),
  crms: z.array(agencyCrmRowSchema),
  alerts: z.array(dashboardAlertSchema),
})

export type Granularity = z.infer<typeof granularitySchema>
export type DashboardQuery = z.infer<typeof dashboardQuerySchema>
export type PeriodTotals = z.infer<typeof periodTotalsSchema>
export type FirstContact = z.infer<typeof firstContactSchema>
export type Guarantee = z.infer<typeof guaranteeSchema>
export type AlertKind = z.infer<typeof alertKindSchema>
export type DashboardAlert = z.infer<typeof dashboardAlertSchema>
export type SeriesPoint = z.infer<typeof seriesPointSchema>
export type CountByKey = z.infer<typeof countByKeySchema>
export type MoneyByCurrency = z.infer<typeof moneyByCurrencySchema>
export type SalesSummary = z.infer<typeof salesSummarySchema>
export type ActivitySummary = z.infer<typeof activitySummarySchema>
export type CrmDashboard = z.infer<typeof crmDashboardSchema>
export type AgencyCrmRow = z.infer<typeof agencyCrmRowSchema>
export type AgencyDashboard = z.infer<typeof agencyDashboardSchema>
