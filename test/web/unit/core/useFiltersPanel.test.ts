import { describe, expect, it } from 'vitest'
import { countActive } from '@/modules/core/hooks/useFiltersPanel'

describe('countActive', () => {
  it('counts only the filters with a value', () => {
    expect(countActive({ stage: 'abc', owner: '', status: 'open' })).toBe(2)
    expect(countActive({ owner: '' })).toBe(0)
  })
})
