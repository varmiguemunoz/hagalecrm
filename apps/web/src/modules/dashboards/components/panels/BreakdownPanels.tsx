import type { CountByKey, DiscardCategory, PeriodTotals } from '@hagalecrm/shared'
import { useT } from '@/modules/core/lib/i18n'
import { BarList } from '@/modules/dashboards/components/panels/BarList'
import { ChartPanel } from '@/modules/dashboards/components/panels/ChartPanel'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { leadsMessages } from '@/modules/leads'
import { asItems } from '@/modules/dashboards/lib/chart'

interface BreakdownPanelsProps {
  totals: PeriodTotals
  bySource: CountByKey[]
  byCampaign: CountByKey[]
  discardReasons: { key: DiscardCategory; count: number }[]
}

export function BreakdownPanels({ totals, bySource, byCampaign, discardReasons }: BreakdownPanelsProps) {
  const t = useT(dashboardsMessages)
  const tLeads = useT(leadsMessages)
  const discards = discardReasons.map(({ key, count }) => ({ key, label: tLeads(key), count }))
  const discarded = discardReasons.reduce((sum, reason) => sum + reason.count, 0)

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <ChartPanel title={t('sourcesTitle')}>
        <BarList items={asItems(bySource)} caption={t('sourcesTitle')} emptyText={t('emptyChart')} total={totals.received} />
      </ChartPanel>
      <ChartPanel title={t('campaignsTitle')}>
        <BarList items={asItems(byCampaign)} caption={t('campaignsTitle')} emptyText={t('emptyChart')} total={totals.received} />
      </ChartPanel>
      <ChartPanel title={t('discardTitle')}>
        <BarList items={discards} caption={t('discardTitle')} emptyText={t('emptyChart')} total={discarded} />
      </ChartPanel>
    </div>
  )
}
