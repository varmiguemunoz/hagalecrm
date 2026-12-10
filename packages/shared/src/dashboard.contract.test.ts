import { describe, expect, it } from 'vitest'
import { dashboardQuerySchema } from './dashboard.contract.js'

describe('dashboardQuerySchema', () => {
  it('accepts a period of up to a year', () => {
    expect(dashboardQuerySchema.safeParse({ from: '2026-01-01T05:00:00.000Z', to: '2026-12-31T05:00:00.000Z' }).success).toBe(true)
  })

  it('rejects a period that ends before it starts or lasts more than a year', () => {
    expect(dashboardQuerySchema.safeParse({ from: '2026-12-01T05:00:00.000Z', to: '2026-11-01T05:00:00.000Z' }).success).toBe(false)
    expect(dashboardQuerySchema.safeParse({ from: '2025-01-01T05:00:00.000Z', to: '2026-12-31T05:00:00.000Z' }).success).toBe(false)
  })

  it('accepts only real time zones', () => {
    const period = { from: '2026-11-01T05:00:00.000Z', to: '2026-12-01T05:00:00.000Z' }

    expect(dashboardQuerySchema.safeParse({ ...period, timeZone: 'America/Hermosillo' }).success).toBe(true)
    expect(dashboardQuerySchema.safeParse({ ...period, timeZone: 'Mars/Olympus' }).success).toBe(false)
  })
})
