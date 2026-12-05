import { useQuery } from '@tanstack/react-query'
import { RecentActivity } from '@/modules/activities'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/utils/format'
import { AlertsList } from '@/modules/dashboards/components/AlertsList'
import { BarList } from '@/modules/dashboards/components/BarList'
import { BreakdownPanels, FunnelPanel } from '@/modules/dashboards/components/BreakdownPanels'
import { ChartPanel } from '@/modules/dashboards/components/ChartPanel'
import { DashboardError, DashboardSkeleton } from '@/modules/dashboards/components/DashboardStates'
import { GuaranteeMeter } from '@/modules/dashboards/components/GuaranteeMeter'
import { MetricCard, MetricGrid } from '@/modules/dashboards/components/MetricCard'
import { PeriodFilter } from '@/modules/dashboards/components/PeriodFilter'
import { ContactedMetric, DeliveredMetric, FirstContactMetric } from '@/modules/dashboards/components/PeriodMetrics'
import { SeriesChart } from '@/modules/dashboards/components/SeriesChart'
import { dashboardsQueries } from '@/modules/dashboards/hooks/dashboards.queries'
import { useDashboardPeriod } from '@/modules/dashboards/hooks/useDashboardPeriod'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { CrmDashboard } from '@hagalecrm/shared'
import { useCurrentWorkspace } from '@/modules/workspaces'

const UNIT_KEYS = { day: 'unitDay', week: 'unitWeek', month: 'unitMonth' } as const

function CrmDashboardContent({ crmId, dashboard, isRefreshing }: { crmId: string; dashboard: CrmDashboard; isRefreshing: boolean }) {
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

export function CrmDashboardPage() {
  const t = useT(dashboardsMessages)
  const workspace = useCurrentWorkspace()
  const { preset, query, changePreset } = useDashboardPeriod()
  const dashboardQuery = useQuery(dashboardsQueries.crm(workspace.id, query))

  return (
    <>
      <PageHeader
        title={workspace.name}
        description={t('crmDescription')}
        actions={<PeriodFilter preset={preset} onChange={changePreset} />}
      />
      {dashboardQuery.data ? (
        <CrmDashboardContent crmId={workspace.id} dashboard={dashboardQuery.data} isRefreshing={dashboardQuery.isPlaceholderData} />
      ) : dashboardQuery.isError ? (
        <DashboardError onRetry={() => dashboardQuery.refetch()} isRetrying={dashboardQuery.isFetching} />
      ) : (
        <DashboardSkeleton />
      )}
    </>
  )
}
