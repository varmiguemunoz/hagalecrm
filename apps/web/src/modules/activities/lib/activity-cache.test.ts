import type { Activity } from '@hagalecrm/shared'
import { describe, expect, it } from 'vitest'
import { prependToTimeline, removeFromTimeline, replaceInTimeline } from '@/modules/activities/lib/activity-cache'
import type { TimelineData } from '@/modules/activities/types/activities.types'

const activity = (id: string) => ({ id, title: id }) as Activity
const timeline: TimelineData = {
  pages: [
    { items: [activity('b'), activity('a')], nextCursor: 'a' },
    { items: [activity('old')], nextCursor: null },
  ],
  pageParams: [null, 'a'],
}

describe('timeline cache', () => {
  it('puts a new activity at the top of the first page', () => {
    expect(prependToTimeline(timeline, activity('c'))?.pages[0]?.items.map((item) => item.id)).toEqual(['c', 'b', 'a'])
  })

  it('swaps the temporary activity for the saved one in any page', () => {
    const saved = { ...activity('old'), title: 'saved' }
    expect(replaceInTimeline(timeline, 'old', saved)?.pages[1]?.items[0]?.title).toBe('saved')
  })

  it('removes an activity', () => {
    expect(removeFromTimeline(timeline, 'a')?.pages[0]?.items.map((item) => item.id)).toEqual(['b'])
  })
})
