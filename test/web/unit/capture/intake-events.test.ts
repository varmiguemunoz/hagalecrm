import { describe, expect, it } from 'vitest'
import { nextEventsPage } from '@/modules/capture/lib/intake-events'

describe('nextEventsPage', () => {
  it('asks for the next page while events are left', () => {
    expect(nextEventsPage({ items: [], page: 1, pageSize: 20, total: 45 })).toBe(2)
    expect(nextEventsPage({ items: [], page: 2, pageSize: 20, total: 45 })).toBe(3)
  })

  it('stops on the last page', () => {
    expect(nextEventsPage({ items: [], page: 3, pageSize: 20, total: 45 })).toBeUndefined()
    expect(nextEventsPage({ items: [], page: 1, pageSize: 20, total: 20 })).toBeUndefined()
    expect(nextEventsPage({ items: [], page: 1, pageSize: 20, total: 0 })).toBeUndefined()
  })
})
