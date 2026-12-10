import { describe, expect, it } from 'vitest'
import { isTallerThanViewport } from '@/modules/core/hooks/useTallerThanViewport'

describe('isTallerThanViewport', () => {
  it('scrolls only when the table passes 70% of the screen', () => {
    expect(isTallerThanViewport(560, 800)).toBe(false)
    expect(isTallerThanViewport(561, 800)).toBe(true)
  })
})
