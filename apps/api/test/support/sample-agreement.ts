import type { CrmAgreementTerms } from '@/modules/organizations/domain/crm-agreement'

export function sampleAgreement(overrides: Partial<CrmAgreementTerms> = {}): CrmAgreementTerms {
  return {
    guaranteedLeadsPerMonth: 25,
    estimatedLeadsMin: 25,
    estimatedLeadsMax: 40,
    adSpendCents: 150_000,
    monthlyPriceCents: 90_000,
    currency: 'USD',
    startsOn: '2026-12-01',
    billingDay: 1,
    addOns: [{ name: 'Calling agent', priceCents: 30_000 }],
    ...overrides,
  }
}
