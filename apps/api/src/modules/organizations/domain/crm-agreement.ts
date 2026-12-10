import { DomainError } from '@/shared/domain/domain-error'

export type Currency = 'USD' | 'COP' | 'MXN'

export interface AgreementAddOn {
  name: string
  priceCents: number
}

export interface CrmAgreementTerms {
  guaranteedLeadsPerMonth: number
  estimatedLeadsMin: number | null
  estimatedLeadsMax: number | null
  adSpendCents: number
  monthlyPriceCents: number
  currency: Currency
  startsOn: string
  billingDay: number
  addOns: AgreementAddOn[]
}

export interface CrmAgreement extends CrmAgreementTerms {
  crmId: string
  updatedAt: Date
}

export function assertValidAgreement({ estimatedLeadsMin, estimatedLeadsMax }: CrmAgreementTerms) {
  if (estimatedLeadsMin === null || estimatedLeadsMax === null) return
  if (estimatedLeadsMax < estimatedLeadsMin) throw new DomainError('INVALID', 'The estimated maximum must be at least the minimum')
}
