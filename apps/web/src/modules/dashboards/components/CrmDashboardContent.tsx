import { RecentActivity } from '@/modules/activities'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { AlertsList } from '@/modules/dashboards/components/panels/AlertsList'
import { BarList } from '@/modules/dashboards/components/panels/BarList'
import { BreakdownPanels } from '@/modules/dashboards/components/panels/BreakdownPanels'
import { ChartPanel } from '@/modules/dashboards/components/panels/ChartPanel'
import { GuaranteeMeter } from '@/modules/dashboards/components/panels/GuaranteeMeter'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { DeliveredMetric } from '@/modules/dashboards/components/metrics/DeliveredMetric'
import { SeriesChart } from '@/modules/dashboards/components/series/SeriesChart'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { CrmDashboard } from '@hagalecrm/shared'
import { UNIT_KEYS } from '@/modules/dashboards/lib/period'
import { MetricGrid } from '@/modules/dashboards/components/metrics/MetricGrid'
import { ContactedMetric } from '@/modules/dashboards/components/metrics/ContactedMetric'
import { FirstContactMetric } from '@/modules/dashboards/components/metrics/FirstContactMetric'
import { FunnelPanel } from '@/modules/dashboards/components/panels/FunnelPanel'

export function CrmDashboardContent({ crmId, dashboard, isRefreshing }: { crmId: string; dashboard: CrmDashboard; isRefreshing: boolean }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const { totals } = dashboard
  const number = (value: number) => formatNumber(value, locale)
  const stages = dashboard.byStage.map((stage) => ({ key: stage.stageId, label: stage.name, count: stage.count }))

  return (
    <div className="flex flex-col gap-4">
      <MetricGrid isBusy={isRefreshing}>
        <DeliveredMetric totals={totals} />
        <ContactedMetric totals={totals} />
        <MetricCard label={t('qualified')} value={number(totals.qualified)} />
        <MetricCard label={t('won')} value={number(totals.won)} />
        <MetricCard
          label={t('pending')}
          value={number(totals.pending)}
          hint={t('pendingHint', { unattended: number(totals.unattended) })}
          isHighlighted={totals.unattended > 0}
        />
        <FirstContactMetric firstContact={dashboard.firstContact} />
      </MetricGrid>
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartPanel
          title={t('seriesTitle')}
          description={t('seriesBody', { unit: t(UNIT_KEYS[dashboard.granularity]) })}
          className="lg:col-span-2"
        >
          <SeriesChart points={dashboard.series} granularity={dashboard.granularity} timeZone={dashboard.timeZone} />
        </ChartPanel>
        <div className="flex flex-col gap-4">
          {dashboard.guarantee && (
            <ChartPanel title={t('guaranteeTitle')}>
              <GuaranteeMeter guarantee={dashboard.guarantee} />
            </ChartPanel>
          )}
          <ChartPanel title={t('alertsTitle')}>
            <AlertsList alerts={dashboard.alerts} />
          </ChartPanel>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <FunnelPanel totals={totals} />
        <ChartPanel title={t('stagesTitle')}>
          <BarList items={stages} caption={t('stagesTitle')} emptyText={t('emptyChart')} />
        </ChartPanel>
      </div>
      <BreakdownPanels
        totals={totals}
        bySource={dashboard.bySource}
        byCampaign={dashboard.byCampaign}
        discardReasons={dashboard.discardReasons}
      />
      <ChartPanel title={t('recentTitle')}>
        <RecentActivity crmId={crmId} />
      </ChartPanel>
    </div>
  )
}
