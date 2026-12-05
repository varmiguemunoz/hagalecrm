import type { FirstContact, PeriodTotals } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber, formatPercent } from '@/modules/core/utils/format'
import { MetricCard } from '@/modules/dashboards/components/MetricCard'
import { durationParts, shareOf } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function DeliveredMetric({ totals }: { totals: PeriodTotals }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const number = (value: number) => formatNumber(value, locale)
  const hint = t('receivedHint', {
    received: number(totals.received),
    invalid: number(totals.invalid),
    duplicates: number(totals.duplicates),
  })

  return <MetricCard label={t('delivered')} value={number(totals.delivered)} hint={hint} />
}

export function ContactedMetric({ totals }: { totals: PeriodTotals }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const share = formatPercent(shareOf(totals.contacted, totals.delivered), locale)

  return <MetricCard label={t('contacted')} value={formatNumber(totals.contacted, locale)} hint={t('contactedHint', { share })} />
}

export function FirstContactMetric({ firstContact }: { firstContact: FirstContact }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const { medianMinutes, within5Minutes } = firstContact

  if (medianMinutes === null) return <MetricCard label={t('firstContact')} value={t('empty')} hint={t('noFirstContact')} />

  const { unit, value } = durationParts(medianMinutes)
  const hint = t('firstContactHint', { fast: formatNumber(within5Minutes, locale) })
  return <MetricCard label={t('firstContact')} value={t(unit, { value: formatNumber(value, locale) })} hint={hint} />
}
