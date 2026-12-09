import { describe, expect, it } from 'vitest'
import { agreementFormDefaults, agreementFormSchema, toCrmAgreement, today } from '@/modules/agency-crms/lib/agreement-form'

const filledForm = {
  guaranteedLeadsPerMonth: '25',
  estimatedLeadsMin: '',
  estimatedLeadsMax: '40',
  adSpend: '1,500',
  monthlyPrice: '900.50',
  currency: 'USD',
  startsOn: '2026-12-01',
  billingDay: '5',
}

describe('agreementFormSchema', () => {
  it('turns the typed amounts into cents and the counts into numbers', () => {
    const values = agreementFormSchema.parse(filledForm)

    expect(toCrmAgreement(values, [])).toEqual({
      guaranteedLeadsPerMonth: 25,
      estimatedLeadsMin: null,
      estimatedLeadsMax: 40,
      adSpendCents: 150_000,
      monthlyPriceCents: 90_050,
      currency: 'USD',
      startsOn: '2026-12-01',
      billingDay: 5,
      addOns: [],
    })
  })

  it('rejects a lead count with decimals', () => {
    expect(agreementFormSchema.safeParse({ ...filledForm, guaranteedLeadsPerMonth: '2.5' }).success).toBe(false)
  })

  it('rejects an estimate whose maximum is below its minimum', () => {
    const result = agreementFormSchema.safeParse({ ...filledForm, estimatedLeadsMin: '50', estimatedLeadsMax: '10' })
    expect(result.error?.issues[0]?.path).toEqual(['estimatedLeadsMax'])
  })
})

describe('agreementFormDefaults', () => {
  it('starts an empty agreement today in dollars', () => {
    expect(agreementFormDefaults(null, '2026-12-04')).toMatchObject({
      currency: 'USD',
      startsOn: '2026-12-04',
      guaranteedLeadsPerMonth: '',
    })
  })

  it('shows saved cents as plain amounts', () => {
    const saved = { ...toCrmAgreement(agreementFormSchema.parse(filledForm), []), updatedAt: '2026-12-04T10:00:00.000Z' }
    expect(agreementFormDefaults(saved, '2026-12-04')).toMatchObject({ adSpend: '1500', monthlyPrice: '900.5', estimatedLeadsMin: '' })
  })
})

describe('today', () => {
  it('gives the local date as YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
