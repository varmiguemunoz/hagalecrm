import { describe, expect, it } from 'vitest'
import { countPages, describeRange } from '@/modules/core/lib/pagination'

describe('countPages', () => {
  it('rounds a partial page up', () => {
    expect(countPages(41, 20)).toBe(3)
  })

  it('always has at least one page', () => {
    expect(countPages(0, 20)).toBe(1)
  })
})

describe('describeRange', () => {
  it('describes a full page', () => {
    expect(describeRange(2, 20, 41)).toEqual({ from: 21, to: 40 })
  })

  it('stops at the total on the last page', () => {
    expect(describeRange(3, 20, 41)).toEqual({ from: 41, to: 41 })
  })

  it('is empty when there are no rows', () => {
    expect(describeRange(1, 20, 0)).toEqual({ from: 0, to: 0 })
  })
})
