import { MetricGridSkeleton } from '@/modules/dashboards/skeletons/MetricGridSkeleton'
import { ChartPanelSkeleton } from '@/modules/dashboards/skeletons/ChartPanelSkeleton'

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <MetricGridSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartPanelSkeleton className="lg:col-span-2" />
        <ChartPanelSkeleton />
      </div>
    </div>
  )
}
