import type { BlockKind, CrmDashboard } from '@hagalecrm/shared'
import { RecentActivity } from '@/modules/activities'
import { formatNumber } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { ActivityMetric } from '@/modules/dashboards/components/blocks/ActivityMetric'
import { PendingDataBlock } from '@/modules/dashboards/components/blocks/PendingDataBlock'
import { SalesMetric } from '@/modules/dashboards/components/blocks/SalesMetric'
import { ContactedMetric } from '@/modules/dashboards/components/metrics/ContactedMetric'
import { DeliveredMetric } from '@/modules/dashboards/components/metrics/DeliveredMetric'
import { FirstContactMetric } from '@/modules/dashboards/components/metrics/FirstContactMetric'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { AlertsList } from '@/modules/dashboards/components/panels/AlertsList'
import { BarList } from '@/modules/dashboards/components/panels/BarList'
import { ChartPanel } from '@/modules/dashboards/components/panels/ChartPanel'
import { FunnelPanel } from '@/modules/dashboards/components/panels/FunnelPanel'
import { GuaranteeMeter } from '@/modules/dashboards/components/panels/GuaranteeMeter'
import { SeriesChart } from '@/modules/dashboards/components/series/SeriesChart'
import { asItems } from '@/modules/dashboards/lib/chart'
import { UNIT_KEYS } from '@/modules/dashboards/lib/period'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { leadsMessages } from '@/modules/leads'

interface DashboardBlockContentProps {
  kind: BlockKind
  crmId: string
  dashboard: CrmDashboard
}

export function DashboardBlockContent({ kind, crmId, dashboard }: DashboardBlockContentProps) {
  const t = useT(dashboardsMessages)
  const tLeads = useT(leadsMessages)
  const { locale } = useLocale()
  const { totals, sales, activity } = dashboard
  const number = (value: number) => formatNumber(value, locale)
  const bars = (title: string, items: { key: string; label: string; count: number }[], total?: number) => (
    <ChartPanel title={title} className="h-full">
      <BarList items={items} caption={title} emptyText={t('emptyChart')} total={total} />
    </ChartPanel>
  )

  switch (kind) {
    case 'leads_received':
      return <MetricCard label={t('received')} value={number(totals.received)} />
    case 'leads_delivered':
      return <DeliveredMetric totals={totals} />
    case 'leads_contacted':
      return <ContactedMetric totals={totals} />
    case 'leads_qualified':
      return <MetricCard label={t('qualified')} value={number(totals.qualified)} />
    case 'leads_won':
      return <MetricCard label={t('won')} value={number(totals.won)} />
    case 'leads_pending':
      return (
        <MetricCard
          label={t('pending')}
          value={number(totals.pending)}
          hint={t('pendingHint', { unattended: number(totals.unattended) })}
          isHighlighted={totals.unattended > 0}
        />
      )
    case 'first_contact':
      return <FirstContactMetric firstContact={dashboard.firstContact} />
    case 'guarantee':
      return dashboard.guarantee ? (
        <ChartPanel title={t('guaranteeTitle')} className="h-full">
          <GuaranteeMeter guarantee={dashboard.guarantee} />
        </ChartPanel>
      ) : (
        <ChartPanel title={t('guaranteeTitle')} className="h-full">
          <p className="text-sm text-muted">{t('noGuarantee')}</p>
        </ChartPanel>
      )
    case 'leads_series':
      return (
        <ChartPanel
          title={t('seriesTitle')}
          description={t('seriesBody', { unit: t(UNIT_KEYS[dashboard.granularity]) })}
          className="h-full"
        >
          <SeriesChart points={dashboard.series} granularity={dashboard.granularity} timeZone={dashboard.timeZone} />
        </ChartPanel>
      )
    case 'funnel':
      return <FunnelPanel totals={totals} />
    case 'leads_by_stage':
      return bars(
        t('stagesTitle'),
        dashboard.byStage.map((stage) => ({ key: stage.stageId, label: stage.name, count: stage.count })),
      )
    case 'leads_by_source':
      return bars(t('sourcesTitle'), asItems(dashboard.bySource), totals.received)
    case 'leads_by_campaign':
      return bars(t('campaignsTitle'), asItems(dashboard.byCampaign), totals.received)
    case 'discard_reasons': {
      const discarded = dashboard.discardReasons.reduce((sum, reason) => sum + reason.count, 0)
      return bars(
        t('discardTitle'),
        dashboard.discardReasons.map(({ key, count }) => ({ key, label: tLeads(key), count })),
        discarded,
      )
    }
    case 'alerts':
      return (
        <ChartPanel title={t('alertsTitle')} className="h-full">
          <AlertsList alerts={dashboard.alerts} />
        </ChartPanel>
      )
    case 'recent_activity':
      return (
        <ChartPanel title={t('recentTitle')}>
          <RecentActivity crmId={crmId} />
        </ChartPanel>
      )
    case 'revenue_won':
    case 'pipeline_value':
    case 'win_rate':
    case 'average_ticket':
      return sales ? <SalesMetric kind={kind} sales={sales} /> : <PendingDataBlock label={t(`block_${kind}`)} />
    case 'won_by_owner':
      return sales ? (
        bars(
          t('block_won_by_owner'),
          sales.wonByOwner.map((owner) => ({ key: owner.ownerId ?? 'none', label: owner.name ?? t('noOwner'), count: owner.count })),
          totals.won,
        )
      ) : (
        <PendingDataBlock label={t('block_won_by_owner')} />
      )
    case 'calls_and_meetings':
    case 'overdue_tasks':
      return activity ? <ActivityMetric kind={kind} activity={activity} /> : <PendingDataBlock label={t(`block_${kind}`)} />
  }
}
