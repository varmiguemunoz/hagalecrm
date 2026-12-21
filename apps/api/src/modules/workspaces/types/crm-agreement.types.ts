import type { Organization } from '@/modules/workspaces/types/organization.types'

type Currency = 'USD' | 'COP' | 'MXN'

interface AgreementAddOn {
  name: string
  priceCents: number
}

interface CrmAgreementTerms {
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

interface CrmAgreement extends CrmAgreementTerms {
  crmId: string
  updatedAt: Date
}

interface CrmWithAgreement {
  crm: Organization
  agreement: CrmAgreement | null
}

export type { AgreementAddOn, CrmAgreement, CrmAgreementTerms, CrmWithAgreement, Currency }
