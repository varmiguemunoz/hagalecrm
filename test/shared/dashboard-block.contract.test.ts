import { describe, expect, it } from 'vitest'
import {
  BLOCKS,
  blockKindSchema,
  CRM_TYPES,
  can,
  createCrmSchema,
  crmTypeSchema,
  GRID_COLUMNS,
  MAX_DASHBOARD_BLOCKS,
  placeBlocks,
  saveDashboardLayoutSchema,
  sectionsOf,
  templateBlocksOf,
} from '@hagalecrm/shared'

describe('Dashboard block catalog', () => {
  it('describes every block kind', () => {
    expect(Object.keys(BLOCKS).sort()).toEqual([...blockKindSchema.options].sort())
  })

  it('gives every CRM type a pipeline and a valid template of blocks', () => {
    for (const crmType of crmTypeSchema.options) {
      const blocks = templateBlocksOf(crmType)

      expect(saveDashboardLayoutSchema.safeParse({ blocks }).success).toBe(true)
      expect(CRM_TYPES[crmType].pipelineTemplate).toBeTruthy()
    }
  })

  it('keeps the guarantee block for people who can read the guarantee', () => {
    expect(BLOCKS.guarantee.permission).toBe('crm:guarantee:read')
    expect(can('seller', 'crm:guarantee:read')).toBe(false)
  })

  it('tells which data sections a set of blocks needs', () => {
    expect([...sectionsOf(['leads_won', 'revenue_won', 'overdue_tasks'])].sort()).toEqual(['activity', 'core', 'sales'])
    expect([...sectionsOf(CRM_TYPES.lead_generation.blocks)]).toEqual(['core'])
  })
})

describe('placeBlocks', () => {
  it('lays blocks out left to right in rows with the size of their kind', () => {
    const placed = placeBlocks([
      { id: 'won', kind: 'leads_won' },
      { id: 'rate', kind: 'win_rate' },
      { id: 'funnel', kind: 'funnel' },
      { id: 'series', kind: 'leads_series' },
    ])

    expect(placed).toEqual([
      { id: 'won', kind: 'leads_won', x: 0, y: 0, w: 4, h: 3 },
      { id: 'rate', kind: 'win_rate', x: 4, y: 0, w: 4, h: 3 },
      { id: 'funnel', kind: 'funnel', x: 0, y: 3, w: 6, h: 6 },
      { id: 'series', kind: 'leads_series', x: 0, y: 9, w: 12, h: 6 },
    ])
  })
})

describe('saveDashboardLayoutSchema', () => {
  const won = { id: 'won', kind: 'leads_won', x: 0, y: 0, w: 4, h: 3 }

  it('accepts a block resized up to the full width of the grid', () => {
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [{ ...won, w: GRID_COLUMNS, h: 8 }] }).success).toBe(true)
  })

  it('rejects the same block twice, an unknown block, no blocks or more than 16', () => {
    const twice = { blocks: [won, { ...won, id: 'again', y: 3 }] }
    const unknown = { blocks: [{ ...won, kind: 'weather' }] }
    const tooMany = { blocks: Array.from({ length: MAX_DASHBOARD_BLOCKS + 1 }, (_, index) => ({ ...won, id: `b${index}`, y: index * 3 })) }

    expect(MAX_DASHBOARD_BLOCKS).toBe(16)
    expect(saveDashboardLayoutSchema.safeParse(twice).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse(unknown).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse(tooMany).success).toBe(false)
  })

  it('rejects a block smaller than its kind allows or wider than the grid', () => {
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [{ ...won, w: 2 }] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [{ ...won, h: 2 }] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [{ ...won, x: 10 }] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [{ ...won, h: 13 }] }).success).toBe(false)
  })

  it('rejects blocks that overlap', () => {
    const rate = { id: 'rate', kind: 'win_rate', x: 2, y: 1, w: 4, h: 3 }

    expect(saveDashboardLayoutSchema.safeParse({ blocks: [won, rate] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [won, { ...rate, x: 4, y: 0 }] }).success).toBe(true)
  })
})

describe('createCrmSchema', () => {
  it('is a lead generation CRM with the pipeline of its type unless told otherwise', () => {
    const parsed = createCrmSchema.parse({ name: 'Clínica', language: 'es' })

    expect(parsed).toEqual({ name: 'Clínica', language: 'es', crmType: 'lead_generation' })
  })

  it('keeps the chosen type and pipeline', () => {
    const parsed = createCrmSchema.parse({ name: 'Academia', language: 'es', crmType: 'courses', pipelineTemplate: 'generic' })

    expect(parsed).toMatchObject({ crmType: 'courses', pipelineTemplate: 'generic' })
  })
})
