import type { CrmMetrics } from '@/modules/dashboards/services/crm-metrics.service'
import type { LeadCurrency } from '@/modules/leads'

function monthlyRevenueOf(crms: CrmMetrics[]) {
  const byCurrency = new Map<LeadCurrency, number>()
  for (const { crm, agreement } of crms) {
    if (crm.status !== 'active' || !agreement) continue
    byCurrency.set(agreement.currency, (byCurrency.get(agreement.currency) ?? 0) + agreement.monthlyPriceCents)
  }
  return [...byCurrency.entries()].map(([currency, amountCents]) => ({ currency, amountCents }))
}

function leadCostsOf({ agreement, monthTotals }: CrmMetrics) {
  if (!agreement) return { costPerLeadCents: null, costPerQualifiedCents: null, currency: null }
  return {
    costPerLeadCents: costPer(agreement.adSpendCents, monthTotals.delivered),
    costPerQualifiedCents: costPer(agreement.adSpendCents, monthTotals.qualified),
    currency: agreement.currency,
  }
}

function costPer(spendCents: number, count: number) {
  return count > 0 ? Math.round(spendCents / count) : null
}

export { monthlyRevenueOf, leadCostsOf }
