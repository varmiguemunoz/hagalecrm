import type { PeriodTotals } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber, formatPercent } from '@/modules/core/lib/format'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { shareOf } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function ContactedMetric({ totals }: { totals: PeriodTotals }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const share = formatPercent(shareOf(totals.contacted, totals.delivered), locale)

  return <MetricCard label={t('contacted')} value={formatNumber(totals.contacted, locale)} hint={t('contactedHint', { share })} />
}
