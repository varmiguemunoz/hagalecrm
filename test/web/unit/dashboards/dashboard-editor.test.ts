import { describe, expect, it } from 'vitest'
import type { DashboardBlock } from '@hagalecrm/shared'
import { addBlock, availableBlocks, canAddBlock, removeBlock, reorderBlocks, spanClassOf } from '@/modules/dashboards/lib/dashboard-editor'
import { formatMoneyList } from '@/modules/core/lib/format'

const blocks: DashboardBlock[] = [
  { id: 'won', kind: 'leads_won' },
  { id: 'funnel', kind: 'funnel' },
  { id: 'tasks', kind: 'overdue_tasks' },
]

describe('dashboard editor', () => {
  it('moves a block to where it was dropped', () => {
    expect(reorderBlocks(blocks, 'won', 'tasks').map((block) => block.id)).toEqual(['funnel', 'tasks', 'won'])
    expect(reorderBlocks(blocks, 'tasks', 'won').map((block) => block.id)).toEqual(['tasks', 'won', 'funnel'])
  })

  it('leaves the blocks alone when dropped on itself or on nothing known', () => {
    expect(reorderBlocks(blocks, 'won', 'won')).toBe(blocks)
    expect(reorderBlocks(blocks, 'won', 'gone')).toBe(blocks)
  })

  it('removes a block by its id', () => {
    expect(removeBlock(blocks, 'funnel').map((block) => block.id)).toEqual(['won', 'tasks'])
  })

  it('adds a block at the end only once', () => {
    expect(addBlock(blocks, 'win_rate').at(-1)).toEqual({ id: 'win_rate', kind: 'win_rate' })
    expect(addBlock(blocks, 'funnel')).toBe(blocks)
  })

  it('stops adding at 24 blocks', () => {
    const full = Array.from({ length: 24 }, (_, index) => ({ id: `b${index}`, kind: 'leads_won' as const }))

    expect(canAddBlock(full)).toBe(false)
    expect(addBlock(full, 'win_rate')).toBe(full)
  })

  it('offers only the blocks not on the dashboard that the person may see', () => {
    expect(availableBlocks(blocks, 'admin', 'activity')).toEqual(['recent_activity', 'calls_and_meetings'])
    expect(availableBlocks(blocks, 'admin', 'marketing')).toContain('guarantee')
    expect(availableBlocks(blocks, 'seller', 'marketing')).not.toContain('guarantee')
  })

  it('spans the grid by block size', () => {
    expect(spanClassOf('leads_won')).toBe('lg:col-span-2')
    expect(spanClassOf('leads_series')).toContain('lg:col-span-6')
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
