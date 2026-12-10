import { useT } from '@/modules/core/lib/i18n'
import { PERIOD_PRESETS } from '@/modules/dashboards/lib/period'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { PeriodPreset } from '@/modules/dashboards/types/dashboards.types'

interface PeriodFilterProps {
  preset: PeriodPreset
  onChange: (preset: PeriodPreset) => void
}

export function PeriodFilter({ preset, onChange }: PeriodFilterProps) {
  const t = useT(dashboardsMessages)
  const labels: Record<PeriodPreset, string> = {
    '7d': t('period7d'),
    '30d': t('period30d'),
    '90d': t('period90d'),
    month: t('periodMonth'),
  }

  return (
    <div role="group" aria-label={t('period')} className="flex flex-wrap gap-1 rounded-ui border border-line bg-surface p-1">
      {PERIOD_PRESETS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === preset}
          onClick={() => onChange(option)}
          className="h-8 rounded-ui px-3 text-sm font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-pressed:bg-sunken aria-pressed:text-ink"
        >
          {labels[option]}
        </button>
      ))}
    </div>
  )
}
