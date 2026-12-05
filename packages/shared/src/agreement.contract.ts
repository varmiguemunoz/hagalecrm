import { z } from 'zod'
import { calendarDateSchema, isoDateSchema } from './date.contract.js'

export const currencySchema = z.enum(['USD', 'COP', 'MXN'])

const MAX_CENTS = 1_000_000_000_000
const MAX_LEADS = 100_000

const centsSchema = z.number().int().min(0).max(MAX_CENTS)
const leadCountSchema = z.number().int().min(0).max(MAX_LEADS)

export const agreementAddOnSchema = z.object({
  name: z.string().trim().min(2).max(80),
  priceCents: centsSchema,
})

export const crmAgreementSchema = z
  .object({
    guaranteedLeadsPerMonth: leadCountSchema,
    estimatedLeadsMin: leadCountSchema.nullable(),
    estimatedLeadsMax: leadCountSchema.nullable(),
    adSpendCents: centsSchema,
    monthlyPriceCents: centsSchema,
    currency: currencySchema,
    startsOn: calendarDateSchema,
    billingDay: z.number().int().min(1).max(28),
    addOns: z.array(agreementAddOnSchema).max(20),
  })
  .refine(hasOrderedEstimate, {
    path: ['estimatedLeadsMax'],
    params: { reason: 'estimatedRangeOrder' },
    message: 'The estimated maximum must be at least the minimum',
  })

function hasOrderedEstimate({
  estimatedLeadsMin,
  estimatedLeadsMax,
}: {
  estimatedLeadsMin: number | null
  estimatedLeadsMax: number | null
}) {
  if (estimatedLeadsMin === null || estimatedLeadsMax === null) return true
  return estimatedLeadsMax >= estimatedLeadsMin
}

export const savedCrmAgreementSchema = crmAgreementSchema.and(z.object({ updatedAt: isoDateSchema }))

export const crmAgreementResponseSchema = z.object({
  agreement: savedCrmAgreementSchema.nullable(),
})

export const agreementSummarySchema = z.object({
  guaranteedLeadsPerMonth: leadCountSchema,
  monthlyPriceCents: centsSchema,
  currency: currencySchema,
})

export type Currency = z.infer<typeof currencySchema>
export type AgreementAddOn = z.infer<typeof agreementAddOnSchema>
export type CrmAgreement = z.infer<typeof crmAgreementSchema>
export type SavedCrmAgreement = z.infer<typeof savedCrmAgreementSchema>
export type CrmAgreementResponse = z.infer<typeof crmAgreementResponseSchema>
export type AgreementSummary = z.infer<typeof agreementSummarySchema>
