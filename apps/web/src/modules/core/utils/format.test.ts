import { describe, expect, it } from 'vitest'
import { formatPhone } from '@/modules/core/utils/format'

describe('formatPhone', () => {
  it('groups the local number and keeps the country code', () => {
    expect(formatPhone('+573001234567')).toBe('+57 300 123 4567')
    expect(formatPhone('+17135550101')).toBe('+1 713 555 0101')
  })

  it('groups a number without country code', () => {
    expect(formatPhone('3001234567')).toBe('300 123 4567')
  })

  it('leaves short numbers as they are', () => {
    expect(formatPhone('+5712345')).toBe('+5712345')
  })
})
