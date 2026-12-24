import type { PERIOD_PRESETS } from '@/modules/dashboards/lib/period'
import type { Granularity, SeriesPoint } from '@hagalecrm/shared'
import type { useDashboardEditor } from '@/modules/dashboards/hooks/useDashboardEditor'

export interface BarItem {
  key: string
  label: string
  count: number
}

export type FunnelStep = 'received' | 'delivered' | 'contacted' | 'qualified' | 'won'

export type PeriodPreset = (typeof PERIOD_PRESETS)[number]

export interface SeriesChartProps {
  points: SeriesPoint[]
  granularity: Granularity
  timeZone: string
}

export type DashboardEditor = ReturnType<typeof useDashboardEditor>
