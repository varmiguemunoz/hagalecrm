import type { PeriodTotals } from '@hagalecrm/shared'
import { useT } from '@/modules/core/lib/i18n'
import { BarList } from '@/modules/dashboards/components/panels/BarList'
import { ChartPanel } from '@/modules/dashboards/components/panels/ChartPanel'
import { funnelOf } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function FunnelPanel({ totals }: { totals: PeriodTotals }) {
  const t = useT(dashboardsMessages)
  const steps = funnelOf(totals).map(({ key, count }) => ({ key, label: t(key), count }))

  return (
    <ChartPanel title={t('funnelTitle')} description={t('funnelBody')}>
      <BarList items={steps} caption={t('funnelTitle')} emptyText={t('emptyChart')} total={totals.received} />
    </ChartPanel>
  )
}
