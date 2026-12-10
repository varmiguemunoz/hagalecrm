import { describe, expect, it } from 'vitest'
import { asItems, asPercent, durationParts, funnelOf, niceCeiling, shareOf } from '@/modules/dashboards/lib/chart'

describe('chart helpers', () => {
  it('rounds the scale up to a readable number', () => {
    expect(niceCeiling(0)).toBe(4)
    expect(niceCeiling(7)).toBe(10)
    expect(niceCeiling(23)).toBe(25)
    expect(niceCeiling(140)).toBe(200)
  })

  it('never divides by zero', () => {
    expect(shareOf(3, 0)).toBe(0)
    expect(shareOf(1, 4)).toBe(0.25)
  })

  it('orders the funnel from received to won', () => {
    const totals = {
      received: 10,
      delivered: 8,
      invalid: 1,
      duplicates: 1,
      contacted: 6,
      qualified: 3,
      won: 1,
      lost: 0,
      pending: 2,
      unattended: 1,
    }

    expect(funnelOf(totals).map((step) => step.count)).toEqual([10, 8, 6, 3, 1])
  })

  it('picks minutes, hours or days for a duration', () => {
    expect(durationParts(4.4)).toEqual({ unit: 'minutes', value: 4 })
    expect(durationParts(150)).toEqual({ unit: 'hours', value: 2.5 })
    expect(durationParts(4320)).toEqual({ unit: 'days', value: 3 })
  })
})

describe('panel helpers', () => {
  it('turns counts into bar items and caps a share at 100%', () => {
    expect(asItems([{ key: 'Facebook', count: 3 }])).toEqual([{ key: 'Facebook', label: 'Facebook', count: 3 }])
    expect(asPercent(0.4)).toBe('40%')
    expect(asPercent(1.5)).toBe('100%')
  })
})
