import { describe, expect, it } from 'vitest'
import {
  BLOCKS,
  blockKindSchema,
  CRM_TYPES,
  can,
  createCrmSchema,
  crmTypeSchema,
  MAX_DASHBOARD_BLOCKS,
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

describe('saveDashboardLayoutSchema', () => {
  it('rejects the same block twice, an unknown block, no blocks or too many', () => {
    const twice = {
      blocks: [
        { id: 'a', kind: 'leads_won' },
        { id: 'b', kind: 'leads_won' },
      ],
    }
    const unknown = { blocks: [{ id: 'a', kind: 'weather' }] }
    const tooMany = { blocks: Array.from({ length: MAX_DASHBOARD_BLOCKS + 1 }, (_, index) => ({ id: `b${index}`, kind: 'leads_won' })) }

    expect(saveDashboardLayoutSchema.safeParse(twice).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse(unknown).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse({ blocks: [] }).success).toBe(false)
    expect(saveDashboardLayoutSchema.safeParse(tooMany).success).toBe(false)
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
