import { describe, expect, it } from 'vitest'
import { lastDelivery } from '@/modules/conversions/lib/last-delivery'

const EARLIER = '2026-12-20T10:00:00.000Z'
const LATER = '2026-12-21T10:00:00.000Z'
const never = { lastSentAt: null, lastError: null, lastErrorAt: null }

describe('lastDelivery', () => {
  it('reports nothing before the first send', () => {
    expect(lastDelivery(never)).toEqual({ kind: 'none' })
  })

  it('reports the last send', () => {
    expect(lastDelivery({ ...never, lastSentAt: EARLIER })).toEqual({ kind: 'sent', at: EARLIER })
  })

  it('reports the error when it is the most recent attempt', () => {
    const status = { lastSentAt: EARLIER, lastError: 'Invalid token', lastErrorAt: LATER }

    expect(lastDelivery(status)).toEqual({ kind: 'failed', message: 'Invalid token', at: LATER })
  })

  it('forgets an error that a later send left behind', () => {
    const status = { lastSentAt: LATER, lastError: 'Invalid token', lastErrorAt: EARLIER }

    expect(lastDelivery(status)).toEqual({ kind: 'sent', at: LATER })
  })
})
