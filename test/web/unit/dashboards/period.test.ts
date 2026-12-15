import { describe, expect, it } from 'vitest'
import { periodRange, readPeriodPreset } from '@/modules/dashboards/lib/period'

const now = new Date(2026, 11, 4, 15, 30)

describe('periodRange', () => {
  it('ends at the start of tomorrow so the range is the same all day', () => {
    const range = periodRange('7d', now)

    expect(range.to).toBe(new Date(2026, 11, 5).toISOString())
    expect(range.from).toBe(new Date(2026, 10, 28).toISOString())
    expect(periodRange('7d', new Date(2026, 11, 4, 8))).toEqual(range)
  })

  it('starts this month on its first day', () => {
    expect(periodRange('month', now).from).toBe(new Date(2026, 11, 1).toISOString())
  })

  it('falls back to 30 days for unknown values', () => {
    expect(readPeriodPreset('90d')).toBe('90d')
    expect(readPeriodPreset('forever')).toBe('30d')
  })
})
