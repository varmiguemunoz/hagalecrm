import { useSearchParamState } from '@/modules/core/hooks/useSearchParamState'
import { DEFAULT_PERIOD, type PeriodPreset, periodRange, readPeriodPreset } from '@/modules/dashboards/lib/period'

export function useDashboardPeriod() {
  const [value, setValue] = useSearchParamState('period')
  const preset = readPeriodPreset(value)
  const changePreset = (next: PeriodPreset) => setValue(next === DEFAULT_PERIOD ? '' : next)

  return { preset, query: periodRange(preset, new Date()), changePreset }
}
