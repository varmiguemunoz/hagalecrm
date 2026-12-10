import type { DashboardQuery } from '@hagalecrm/shared'
import type { PeriodPreset } from '@/modules/dashboards/types/dashboards.types'

export const PERIOD_PRESETS = ['7d', '30d', '90d', 'month'] as const
export const DEFAULT_PERIOD: PeriodPreset = '30d'

const PRESET_DAYS = { '7d': 7, '30d': 30, '90d': 90 } as const

export function readPeriodPreset(value: string): PeriodPreset {
  return PERIOD_PRESETS.find((preset) => preset === value) ?? DEFAULT_PERIOD
}

function startOfDay(date: Date, daysToAdd = 0) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + daysToAdd)
}

export function periodRange(preset: PeriodPreset, now: Date): DashboardQuery {
  const to = startOfDay(now, 1)
  const from = preset === 'month' ? new Date(now.getFullYear(), now.getMonth(), 1) : startOfDay(now, 1 - PRESET_DAYS[preset])
  return { from: from.toISOString(), to: to.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
}

export const UNIT_KEYS = { day: 'unitDay', week: 'unitWeek', month: 'unitMonth' } as const
