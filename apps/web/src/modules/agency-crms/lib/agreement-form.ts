import { type CrmAgreement, currencySchema, type SavedCrmAgreement } from '@hagalecrm/shared'
import { z } from 'zod'
import type { AgreementFormInput, AgreementFormValues } from '@/modules/agency-crms/types/agency-crms.types'

const MAX_LEADS = 100_000
const CENTS_PER_UNIT = 100

const wholeNumberText = z
  .string()
  .trim()
  .refine((text) => /^\d+$/.test(text), { params: { reason: 'wholeNumber' } })
  .transform(Number)
  .pipe(z.number().max(MAX_LEADS))

const optionalWholeNumberText = z
  .string()
  .trim()
  .refine((text) => text === '' || /^\d+$/.test(text), { params: { reason: 'wholeNumber' } })
  .transform((text) => (text === '' ? null : Number(text)))
  .pipe(z.number().max(MAX_LEADS).nullable())

const amountText = z
  .string()
  .trim()
  .transform((text) => text.replaceAll(',', ''))
  .refine((text) => /^\d+(\.\d{1,2})?$/.test(text), { params: { reason: 'amount' } })
  .transform((text) => Math.round(Number(text) * CENTS_PER_UNIT))

export const agreementFormSchema = z
  .object({
    guaranteedLeadsPerMonth: wholeNumberText,
    estimatedLeadsMin: optionalWholeNumberText,
    estimatedLeadsMax: optionalWholeNumberText,
    adSpend: amountText,
    monthlyPrice: amountText,
    currency: currencySchema,
    startsOn: z.iso.date(),
    billingDay: z.coerce.number().int().min(1).max(28),
  })
  .refine(hasOrderedEstimate, { path: ['estimatedLeadsMax'], params: { reason: 'estimatedRangeOrder' } })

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

function centsToText(cents: number) {
  return String(cents / CENTS_PER_UNIT)
}

export function agreementFormDefaults(agreement: SavedCrmAgreement | null, today: string): AgreementFormInput {
  if (!agreement) {
    return {
      guaranteedLeadsPerMonth: '',
      estimatedLeadsMin: '',
      estimatedLeadsMax: '',
      adSpend: '',
      monthlyPrice: '',
      currency: 'USD',
      startsOn: today,
      billingDay: '1',
    }
  }

  return {
    guaranteedLeadsPerMonth: String(agreement.guaranteedLeadsPerMonth),
    estimatedLeadsMin: agreement.estimatedLeadsMin === null ? '' : String(agreement.estimatedLeadsMin),
    estimatedLeadsMax: agreement.estimatedLeadsMax === null ? '' : String(agreement.estimatedLeadsMax),
    adSpend: centsToText(agreement.adSpendCents),
    monthlyPrice: centsToText(agreement.monthlyPriceCents),
    currency: agreement.currency,
    startsOn: agreement.startsOn,
    billingDay: String(agreement.billingDay),
  }
}

export function toCrmAgreement(values: AgreementFormValues, addOns: CrmAgreement['addOns']): CrmAgreement {
  return {
    guaranteedLeadsPerMonth: values.guaranteedLeadsPerMonth,
    estimatedLeadsMin: values.estimatedLeadsMin,
    estimatedLeadsMax: values.estimatedLeadsMax,
    adSpendCents: values.adSpend,
    monthlyPriceCents: values.monthlyPrice,
    currency: values.currency,
    startsOn: values.startsOn,
    billingDay: values.billingDay,
    addOns,
  }
}

export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
