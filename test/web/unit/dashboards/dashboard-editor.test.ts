import { describe, expect, it } from 'vitest'
import { type DashboardBlock, dashboardBlocksSchema } from '@hagalecrm/shared'
import {
  addBlock,
  arrangeBlocks,
  availableBlocks,
  canAddBlock,
  compactBlocks,
  gridItemOf,
  readingOrder,
  removeBlock,
} from '@/modules/dashboards/lib/dashboard-editor'
import { formatMoneyList } from '@/modules/core/lib/format'

const won: DashboardBlock = { id: 'won', kind: 'leads_won', x: 0, y: 0, w: 4, h: 3 }
const funnel: DashboardBlock = { id: 'funnel', kind: 'funnel', x: 4, y: 0, w: 8, h: 6 }
const tasks: DashboardBlock = { id: 'tasks', kind: 'overdue_tasks', x: 0, y: 3, w: 4, h: 3 }
const blocks = [won, funnel, tasks]

describe('dashboard editor', () => {
  it('gives the grid each block with the limits of its kind, up to the full width', () => {
    expect(gridItemOf(won)).toEqual({ i: 'won', x: 0, y: 0, w: 4, h: 3, minW: 3, minH: 3, maxW: 12, maxH: 12 })
    expect(gridItemOf(funnel)).toMatchObject({ minW: 4, minH: 4, maxW: 12 })
  })

  it('keeps where each block was moved and how big it was made', () => {
    const arranged = arrangeBlocks(blocks, [
      { i: 'won', x: 6, y: 2, w: 6, h: 5 },
      { i: 'funnel', x: 0, y: 0, w: 6, h: 6 },
    ])

    expect(arranged).toEqual([
      { id: 'won', kind: 'leads_won', x: 6, y: 2, w: 6, h: 5 },
      { id: 'funnel', kind: 'funnel', x: 0, y: 0, w: 6, h: 6 },
      tasks,
    ])
  })

  it('lifts every block into the gap above it without stacking two blocks', () => {
    const scattered = [won, { ...funnel, y: 9 }, { ...tasks, y: 14 }]

    const compacted = compactBlocks(scattered)

    expect(compacted).toEqual([won, { ...funnel, y: 0 }, { ...tasks, y: 3 }])
    expect(dashboardBlocksSchema.safeParse(compacted).success).toBe(true)
  })

  it('reads the blocks row by row, left to right', () => {
    const shuffled = [tasks, funnel, won]

    expect(readingOrder(shuffled).map((block) => block.id)).toEqual(['won', 'funnel', 'tasks'])
  })

  it('removes a block by its id', () => {
    expect(removeBlock(blocks, 'funnel').map((block) => block.id)).toEqual(['won', 'tasks'])
  })

  it('adds a block below the others with the size of its kind, only once', () => {
    expect(addBlock(blocks, 'win_rate').at(-1)).toEqual({ id: 'win_rate', kind: 'win_rate', x: 0, y: 6, w: 4, h: 3 })
    expect(addBlock(blocks, 'funnel')).toBe(blocks)
  })

  it('stops adding at 16 blocks', () => {
    const full = Array.from({ length: 16 }, (_, index) => ({ ...won, id: `b${index}`, y: index * 3 }))

    expect(canAddBlock(full)).toBe(false)
    expect(addBlock(full, 'win_rate')).toBe(full)
    expect(canAddBlock(full.slice(1))).toBe(true)
  })

  it('offers only the blocks not on the dashboard that the person may see', () => {
    expect(availableBlocks(blocks, 'admin', 'activity')).toEqual(['recent_activity', 'calls_and_meetings'])
    expect(availableBlocks(blocks, 'admin', 'marketing')).toContain('guarantee')
    expect(availableBlocks(blocks, 'seller', 'marketing')).not.toContain('guarantee')
  })
})

describe('formatMoneyList', () => {
  it('joins the amounts of every currency and shows a dash without money', () => {
    const text = formatMoneyList(
      [
        { currency: 'USD', amountCents: 150_000 },
        { currency: 'COP', amountCents: 90_000_00 },
      ],
      'en',
      '—',
    )

    expect(text).toContain('1,500')
    expect(text).toContain(' · ')
    expect(formatMoneyList([], 'en', '—')).toBe('—')
  })
})
