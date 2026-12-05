import type { SavedCrmAgreement } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatCalendarDate, formatMoney, formatNumber } from '@/modules/core/utils/format'

function SummaryRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="font-semibold tabular-nums sm:text-right">{children}</dd>
    </div>
  )
}

function useEstimateText({ estimatedLeadsMin: min, estimatedLeadsMax: max }: SavedCrmAgreement) {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const format = (value: number) => formatNumber(value, locale)

  if (min !== null && max !== null) return t('estimateRange', { min: format(min), max: format(max) })
  if (min !== null) return t('estimateFrom', { min: format(min) })
  if (max !== null) return t('estimateUpTo', { max: format(max) })
  return t('noEstimate')
}

export function AgreementSummary({ agreement }: { agreement: SavedCrmAgreement }) {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const money = (cents: number) => formatMoney(cents, agreement.currency, locale)
  const estimateText = useEstimateText(agreement)

  const addOnsText =
    agreement.addOns.length === 0 ? t('noAddOns') : agreement.addOns.map((addOn) => `${addOn.name} · ${money(addOn.priceCents)}`).join(', ')

  return (
    <dl className="max-w-2xl divide-y divide-line rounded-ui border border-line">
      <SummaryRow term={t('guaranteedLeads')}>{formatNumber(agreement.guaranteedLeadsPerMonth, locale)}</SummaryRow>
      <SummaryRow term={t('estimatedLeads')}>{estimateText}</SummaryRow>
      <SummaryRow term={t('monthlyPrice')}>{money(agreement.monthlyPriceCents)}</SummaryRow>
      <SummaryRow term={t('adSpend')}>{money(agreement.adSpendCents)}</SummaryRow>
      <SummaryRow term={t('startsOn')}>{formatCalendarDate(agreement.startsOn, locale)}</SummaryRow>
      <SummaryRow term={t('billingDay')}>{t('billingDayValue', { day: agreement.billingDay })}</SummaryRow>
      <SummaryRow term={t('addOns')}>{addOnsText}</SummaryRow>
    </dl>
  )
}
