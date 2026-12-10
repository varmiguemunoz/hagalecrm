import { describe, expect, it } from 'vitest'
import { centsToText, textToCents } from '@/modules/leads/lib/amount'

describe('amount', () => {
  it('shows cents as a plain amount', () => {
    expect(centsToText(150_050)).toBe('1500.5')
    expect(centsToText(null)).toBe('')
  })

  it('reads an amount with thousand separators', () => {
    expect(textToCents(' 1,500.50 ')).toBe(150_050)
    expect(textToCents('')).toBeNull()
  })

  it('rejects text that is not an amount', () => {
    expect(textToCents('12.345')).toBeUndefined()
    expect(textToCents('abc')).toBeUndefined()
  })
})
