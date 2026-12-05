import type { CountByKey, DiscardCategory, PeriodTotals } from '@hagalecrm/shared'
import { useT } from '@/modules/core/lib/i18n'
import { BarList } from '@/modules/dashboards/components/BarList'
import { ChartPanel } from '@/modules/dashboards/components/ChartPanel'
import { funnelOf } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { leadsMessages } from '@/modules/leads'

interface BreakdownPanelsProps {
  totals: PeriodTotals
  bySource: CountByKey[]
  byCampaign: CountByKey[]
  discardReasons: { key: DiscardCategory; count: number }[]
}

const asItems = (counts: CountByKey[]) => counts.map(({ key, count }) => ({ key, label: key, count }))

export function FunnelPanel({ totals }: { totals: PeriodTotals }) {
  const t = useT(dashboardsMessages)
  const steps = funnelOf(totals).map(({ key, count }) => ({ key, label: t(key), count }))

  return (
    <ChartPanel title={t('funnelTitle')} description={t('funnelBody')}>
      <BarList items={steps} caption={t('funnelTitle')} emptyText={t('emptyChart')} total={totals.received} />
    </ChartPanel>
  )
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
