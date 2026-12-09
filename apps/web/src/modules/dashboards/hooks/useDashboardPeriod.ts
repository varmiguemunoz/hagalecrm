import { useSearchParamState } from '@/modules/core/hooks/useSearchParamState'
import { DEFAULT_PERIOD, periodRange, readPeriodPreset } from '@/modules/dashboards/lib/period'
import type { PeriodPreset } from '@/modules/dashboards/types/dashboards.types'

export function useDashboardPeriod() {
  const [value, setValue] = useSearchParamState('period')
  const preset = readPeriodPreset(value)
  const changePreset = (next: PeriodPreset) => setValue(next === DEFAULT_PERIOD ? '' : next)

  return { preset, query: periodRange(preset, new Date()), changePreset }
}
