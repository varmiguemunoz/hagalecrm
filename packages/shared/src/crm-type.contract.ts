import { z } from 'zod'
import { type BlockKind, type DashboardBlock, placeBlocks } from './dashboard-block.contract.js'
import type { PipelineTemplate } from './pipeline.contract.js'

export const crmTypeSchema = z.enum(['lead_generation', 'services', 'in_person_products', 'courses', 'generic'])

export type CrmType = z.infer<typeof crmTypeSchema>

export const DEFAULT_CRM_TYPE: CrmType = 'lead_generation'

export interface CrmTypeDefinition {
  pipelineTemplate: PipelineTemplate
  blocks: BlockKind[]
}

export const CRM_TYPES: Record<CrmType, CrmTypeDefinition> = {
  lead_generation: {
    pipelineTemplate: 'b2b',
    blocks: [
      'leads_delivered',
      'leads_contacted',
      'leads_qualified',
      'leads_won',
      'leads_pending',
      'first_contact',
      'leads_series',
      'guarantee',
      'alerts',
      'funnel',
      'leads_by_stage',
      'leads_by_source',
      'leads_by_campaign',
      'discard_reasons',
      'recent_activity',
    ],
  },
  services: {
    pipelineTemplate: 'services',
    blocks: ['revenue_won', 'win_rate', 'average_ticket', 'first_contact', 'won_by_owner', 'funnel', 'leads_by_stage', 'overdue_tasks'],
  },
  in_person_products: {
    pipelineTemplate: 'products',
    blocks: ['revenue_won', 'leads_won', 'average_ticket', 'leads_series', 'leads_by_source', 'won_by_owner'],
  },
  courses: {
    pipelineTemplate: 'courses',
    blocks: ['leads_received', 'leads_qualified', 'leads_won', 'win_rate', 'revenue_won', 'leads_series', 'leads_by_campaign', 'funnel'],
  },
  generic: {
    pipelineTemplate: 'generic',
    blocks: ['leads_received', 'leads_won', 'win_rate', 'leads_by_stage', 'leads_series', 'recent_activity'],
  },
}

export function templateBlocksOf(crmType: CrmType): DashboardBlock[] {
  return placeBlocks(CRM_TYPES[crmType].blocks.map((kind) => ({ id: kind, kind })))
}

export const changeCrmTypeSchema = z.object({ crmType: crmTypeSchema })

export type ChangeCrmType = z.infer<typeof changeCrmTypeSchema>
