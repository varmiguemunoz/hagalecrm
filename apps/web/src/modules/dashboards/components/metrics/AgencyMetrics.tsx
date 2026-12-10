import type { AgencyDashboard } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatNumber } from '@/modules/core/lib/format'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { DeliveredMetric } from '@/modules/dashboards/components/metrics/DeliveredMetric'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { MetricGrid } from '@/modules/dashboards/components/metrics/MetricGrid'
import { FirstContactMetric } from '@/modules/dashboards/components/metrics/FirstContactMetric'

export function AgencyMetrics({ dashboard, isRefreshing }: { dashboard: AgencyDashboard; isRefreshing: boolean }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const { crmCounts, totals } = dashboard
  const number = (value: number) => formatNumber(value, locale)
  const revenue = dashboard.monthlyRevenue.map(({ amountCents, currency }) => formatMoney(amountCents, currency, locale)).join(' · ')

  return (
    <MetricGrid isBusy={isRefreshing}>
      <MetricCard label={t('crmsActive')} value={number(crmCounts.active)} hint={t('crmsPaused', { count: number(crmCounts.paused) })} />
      <MetricCard label={t('revenue')} value={revenue || t('empty')} hint={revenue ? t('revenueHint') : t('noRevenue')} />
      <DeliveredMetric totals={totals} />
      <MetricCard label={t('qualified')} value={number(totals.qualified)} />
      <MetricCard label={t('won')} value={number(totals.won)} />
      <FirstContactMetric firstContact={dashboard.firstContact} />
    </MetricGrid>
  )
}
