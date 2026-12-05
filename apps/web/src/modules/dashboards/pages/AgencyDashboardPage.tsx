import type { AgencyDashboard } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatNumber } from '@/modules/core/utils/format'
import { AgencyCrmsTable } from '@/modules/dashboards/components/AgencyCrmsTable'
import { AlertsList } from '@/modules/dashboards/components/AlertsList'
import { BreakdownPanels, FunnelPanel } from '@/modules/dashboards/components/BreakdownPanels'
import { ChartPanel } from '@/modules/dashboards/components/ChartPanel'
import { DashboardError, DashboardSkeleton } from '@/modules/dashboards/components/DashboardStates'
import { MetricCard, MetricGrid } from '@/modules/dashboards/components/MetricCard'
import { PeriodFilter } from '@/modules/dashboards/components/PeriodFilter'
import { DeliveredMetric, FirstContactMetric } from '@/modules/dashboards/components/PeriodMetrics'
import { SeriesChart } from '@/modules/dashboards/components/SeriesChart'
import { dashboardsQueries } from '@/modules/dashboards/hooks/dashboards.queries'
import { useDashboardPeriod } from '@/modules/dashboards/hooks/useDashboardPeriod'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { crmPath, useCurrentWorkspace } from '@/modules/workspaces'

const UNIT_KEYS = { day: 'unitDay', week: 'unitWeek', month: 'unitMonth' } as const

function AgencyMetrics({ dashboard, isRefreshing }: { dashboard: AgencyDashboard; isRefreshing: boolean }) {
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

function AgencyDashboardContent({ dashboard, isRefreshing }: { dashboard: AgencyDashboard; isRefreshing: boolean }) {
  const t = useT(dashboardsMessages)

  return (
    <div className="flex flex-col gap-4">
      <AgencyMetrics dashboard={dashboard} isRefreshing={isRefreshing} />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartPanel
          title={t('seriesTitle')}
          description={t('seriesBody', { unit: t(UNIT_KEYS[dashboard.granularity]) })}
          className="lg:col-span-2"
        >
          <SeriesChart points={dashboard.series} granularity={dashboard.granularity} timeZone={dashboard.timeZone} />
        </ChartPanel>
        <ChartPanel title={t('alertsTitle')}>
          <AlertsList alerts={dashboard.alerts} linkTo={crmPath} />
        </ChartPanel>
      </div>
      <ChartPanel title={t('crmsTitle')}>
        <AgencyCrmsTable rows={dashboard.crms} isRefreshing={isRefreshing} />
      </ChartPanel>
      <FunnelPanel totals={dashboard.totals} />
      <BreakdownPanels
        totals={dashboard.totals}
        bySource={dashboard.bySource}
        byCampaign={dashboard.byCampaign}
        discardReasons={dashboard.discardReasons}
      />
    </div>
  )
}

export function AgencyDashboardPage() {
  const t = useT(dashboardsMessages)
  const workspace = useCurrentWorkspace()
  const { preset, query, changePreset } = useDashboardPeriod()
  const dashboardQuery = useQuery(dashboardsQueries.agency(workspace.id, query))

  return (
    <>
      <PageHeader
        title={workspace.name}
        description={t('agencyDescription')}
        actions={<PeriodFilter preset={preset} onChange={changePreset} />}
      />
      {dashboardQuery.data ? (
        <AgencyDashboardContent dashboard={dashboardQuery.data} isRefreshing={dashboardQuery.isPlaceholderData} />
      ) : dashboardQuery.isError ? (
        <DashboardError onRetry={() => dashboardQuery.refetch()} isRetrying={dashboardQuery.isFetching} />
      ) : (
        <DashboardSkeleton />
      )}
    </>
  )
}
