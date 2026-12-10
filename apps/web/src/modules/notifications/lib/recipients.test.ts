import { describe, expect, it } from 'vitest'
import { isMissingPeople, toggleRecipient } from '@/modules/notifications/lib/recipients'

describe('notice recipients', () => {
  it('adds a person who is not chosen and removes one who is', () => {
    expect(toggleRecipient(['ana'], 'luis')).toEqual(['ana', 'luis'])
    expect(toggleRecipient(['ana', 'luis'], 'ana')).toEqual(['luis'])
  })

  it('asks for people only when the choice is custom and empty', () => {
    expect(isMissingPeople(null)).toBe(false)
    expect(isMissingPeople([])).toBe(true)
    expect(isMissingPeople(['ana'])).toBe(false)
  })
})
