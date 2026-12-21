import type { CrmAgreementDocument } from '@/modules/workspaces/schemas/crm-agreement.schema'
import type { CrmAgreement } from '@/modules/workspaces/types/crm-agreement.types'

function toAgreement(document: CrmAgreementDocument): CrmAgreement {
  return {
    crmId: document.crmId.toString(),
    guaranteedLeadsPerMonth: document.guaranteedLeadsPerMonth,
    estimatedLeadsMin: document.estimatedLeadsMin,
    estimatedLeadsMax: document.estimatedLeadsMax,
    adSpendCents: document.adSpendCents,
    monthlyPriceCents: document.monthlyPriceCents,
    currency: document.currency,
    startsOn: document.startsOn,
    billingDay: document.billingDay,
    addOns: document.addOns.map(({ name, priceCents }) => ({ name, priceCents })),
    updatedAt: document.updatedAt,
  }
}

export { toAgreement }
