import { describe, expect, it } from 'vitest'
import { nextOptionIndex } from '@/modules/core/lib/option-navigation'

describe('nextOptionIndex', () => {
  it('moves down and up without leaving the list', () => {
    expect(nextOptionIndex(0, 'ArrowDown', 3)).toBe(1)
    expect(nextOptionIndex(2, 'ArrowDown', 3)).toBe(2)
    expect(nextOptionIndex(1, 'ArrowUp', 3)).toBe(0)
    expect(nextOptionIndex(0, 'ArrowUp', 3)).toBe(0)
  })

  it('jumps to the first and last option', () => {
    expect(nextOptionIndex(1, 'Home', 4)).toBe(0)
    expect(nextOptionIndex(1, 'End', 4)).toBe(3)
  })

  it('ignores other keys and empty lists', () => {
    expect(nextOptionIndex(1, 'a', 3)).toBeNull()
    expect(nextOptionIndex(0, 'ArrowDown', 0)).toBeNull()
  })
})
