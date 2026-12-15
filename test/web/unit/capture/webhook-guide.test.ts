import { describe, expect, it } from 'vitest'
import { maskedKey } from '@/modules/capture/lib/webhook-guide'

describe('maskedKey', () => {
  it('shows only the start of the key', () => {
    expect(maskedKey('hk_ab12cd34ef')).toBe('hk_ab12c••••••••')
  })
})
