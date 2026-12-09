import type { SavedCrmAgreement } from '@hagalecrm/shared'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatCalendarDate, formatMoney, formatNumber } from '@/modules/core/lib/format'
import { useEstimateText } from '@/modules/agency-crms/hooks/useEstimateText'
import { AgreementSummaryRow } from '@/modules/agency-crms/components/AgreementSummaryRow'

export function AgreementSummary({ agreement }: { agreement: SavedCrmAgreement }) {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const money = (cents: number) => formatMoney(cents, agreement.currency, locale)
  const estimateText = useEstimateText(agreement)

  const addOnsText =
    agreement.addOns.length === 0 ? t('noAddOns') : agreement.addOns.map((addOn) => `${addOn.name} · ${money(addOn.priceCents)}`).join(', ')

  return (
    <dl className="max-w-2xl divide-y divide-line rounded-ui border border-line">
      <AgreementSummaryRow term={t('guaranteedLeads')}>{formatNumber(agreement.guaranteedLeadsPerMonth, locale)}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('estimatedLeads')}>{estimateText}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('monthlyPrice')}>{money(agreement.monthlyPriceCents)}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('adSpend')}>{money(agreement.adSpendCents)}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('startsOn')}>{formatCalendarDate(agreement.startsOn, locale)}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('billingDay')}>{t('billingDayValue', { day: agreement.billingDay })}</AgreementSummaryRow>
      <AgreementSummaryRow term={t('addOns')}>{addOnsText}</AgreementSummaryRow>
    </dl>
  )
}
