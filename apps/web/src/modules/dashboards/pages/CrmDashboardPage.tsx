import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { DashboardError } from '@/modules/dashboards/components/DashboardError'
import { PeriodFilter } from '@/modules/dashboards/components/PeriodFilter'
import { dashboardsQueries } from '@/modules/dashboards/hooks/dashboards.queries'
import { useDashboardPeriod } from '@/modules/dashboards/hooks/useDashboardPeriod'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { CrmDashboardContent } from '@/modules/dashboards/components/CrmDashboardContent'
import { DashboardSkeleton } from '@/modules/dashboards/skeletons/DashboardSkeleton'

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
