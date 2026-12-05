import { describe, expect, it } from 'vitest'
import { countPages, describeRange, readPage, readPageSize } from '@/modules/core/lib/pagination'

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

describe('page size', () => {
  it('accepts 15, 25 or 50 rows and falls back to 15', () => {
    expect(readPageSize('50')).toBe(50)
    expect(readPageSize('100')).toBe(15)
    expect(readPageSize('')).toBe(15)
  })

  it('reads the page from the URL', () => {
    expect(readPage('3')).toBe(3)
    expect(readPage('-2')).toBe(1)
    expect(readPage('abc')).toBe(1)
  })
})
