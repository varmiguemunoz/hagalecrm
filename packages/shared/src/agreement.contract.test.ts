import { describe, expect, it } from 'vitest'
import { crmAgreementSchema } from './agreement.contract.js'

const agreement = {
  guaranteedLeadsPerMonth: 25,
  estimatedLeadsMin: null,
  estimatedLeadsMax: null,
  adSpendCents: 150_000,
  monthlyPriceCents: 90_000,
  currency: 'USD',
  startsOn: '2026-12-01',
  billingDay: 5,
  addOns: [],
}

describe('crmAgreementSchema', () => {
  it('accepts an agreement without estimate', () => {
    expect(crmAgreementSchema.safeParse(agreement).success).toBe(true)
  })

  it('rejects an estimate whose maximum is below its minimum', () => {
    const result = crmAgreementSchema.safeParse({ ...agreement, estimatedLeadsMin: 40, estimatedLeadsMax: 20 })
    expect(result.error?.issues[0]?.path).toEqual(['estimatedLeadsMax'])
  })

  it('keeps the billing day inside every month', () => {
    expect(crmAgreementSchema.safeParse({ ...agreement, billingDay: 29 }).success).toBe(false)
  })

  it('stores money in whole cents', () => {
    expect(crmAgreementSchema.safeParse({ ...agreement, monthlyPriceCents: 9.5 }).success).toBe(false)
  })
})
