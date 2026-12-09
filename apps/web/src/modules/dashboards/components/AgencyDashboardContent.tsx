import type { AgencyDashboard } from '@hagalecrm/shared'
import { UNIT_KEYS } from '@/modules/dashboards/lib/period'
import { useT } from '@/modules/core/lib/i18n'
import { AgencyCrmsTable } from '@/modules/dashboards/components/AgencyCrmsTable'
import { AlertsList } from '@/modules/dashboards/components/panels/AlertsList'
import { BreakdownPanels } from '@/modules/dashboards/components/panels/BreakdownPanels'
import { ChartPanel } from '@/modules/dashboards/components/panels/ChartPanel'
import { SeriesChart } from '@/modules/dashboards/components/series/SeriesChart'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { crmPath } from '@/modules/workspaces'
import { AgencyMetrics } from '@/modules/dashboards/components/metrics/AgencyMetrics'
import { FunnelPanel } from '@/modules/dashboards/components/panels/FunnelPanel'

export function AgencyDashboardContent({ dashboard, isRefreshing }: { dashboard: AgencyDashboard; isRefreshing: boolean }) {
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
