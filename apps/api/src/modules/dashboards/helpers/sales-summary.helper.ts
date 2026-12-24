import type { CountByKey, MoneyTotal, PeriodTotals } from '@/modules/leads'

interface SalesInput {
  totals: PeriodTotals
  wonValue: MoneyTotal[]
  openValue: MoneyTotal[]
  wonByOwner: CountByKey[]
  ownerNames: Map<string, string | null>
}

const PERCENT = 100

function winRateOf({ won, lost }: PeriodTotals) {
  const closed = won + lost
  if (closed === 0) return null
  return Math.round((won / closed) * PERCENT)
}

function amountsOf(totals: MoneyTotal[]) {
  return totals.map(({ currency, amountCents }) => ({ currency, amountCents }))
}

function averagesOf(totals: MoneyTotal[]) {
  return totals
    .filter(({ count }) => count > 0)
    .map(({ currency, amountCents, count }) => ({ currency, amountCents: Math.round(amountCents / count) }))
}

function salesSummaryOf({ totals, wonValue, openValue, wonByOwner, ownerNames }: SalesInput) {
  return {
    wonValue: amountsOf(wonValue),
    pipelineValue: amountsOf(openValue),
    averageTicket: averagesOf(wonValue),
    winRate: winRateOf(totals),
    wonByOwner: wonByOwner.map(({ key, count }) => ({ ownerId: key, name: ownerNames.get(key) ?? null, count })),
  }
}

export { salesSummaryOf, winRateOf }
