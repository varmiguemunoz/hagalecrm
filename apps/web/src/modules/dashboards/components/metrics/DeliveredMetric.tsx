import type { PeriodTotals } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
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
