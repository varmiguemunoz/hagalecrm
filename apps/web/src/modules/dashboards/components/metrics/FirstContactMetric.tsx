import type { FirstContact } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { durationParts } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function FirstContactMetric({ firstContact }: { firstContact: FirstContact }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const { medianMinutes, within5Minutes } = firstContact

  if (medianMinutes === null) return <MetricCard label={t('firstContact')} value={t('empty')} hint={t('noFirstContact')} />

  const { unit, value } = durationParts(medianMinutes)
  const hint = t('firstContactHint', { fast: formatNumber(within5Minutes, locale) })
  return <MetricCard label={t('firstContact')} value={t(unit, { value: formatNumber(value, locale) })} hint={hint} />
}
