import { z } from 'zod'
import type { Permission } from './permissions.contract.js'

export const blockKindSchema = z.enum([
  'leads_received',
  'leads_delivered',
  'leads_contacted',
  'leads_qualified',
  'leads_won',
  'leads_pending',
  'first_contact',
  'guarantee',
  'leads_series',
  'funnel',
  'leads_by_stage',
  'leads_by_source',
  'leads_by_campaign',
  'discard_reasons',
  'alerts',
  'recent_activity',
  'revenue_won',
  'pipeline_value',
  'win_rate',
  'average_ticket',
  'won_by_owner',
  'calls_and_meetings',
  'overdue_tasks',
])

export const blockSizeSchema = z.enum(['sm', 'md', 'lg'])
export const blockGroupSchema = z.enum(['leads', 'sales', 'activity', 'marketing'])
export const dashboardSectionSchema = z.enum(['core', 'sales', 'activity'])

export type BlockKind = z.infer<typeof blockKindSchema>
export type BlockSize = z.infer<typeof blockSizeSchema>
export type BlockGroup = z.infer<typeof blockGroupSchema>
export type DashboardSection = z.infer<typeof dashboardSectionSchema>

export interface BlockDefinition {
  size: BlockSize
  group: BlockGroup
  section: DashboardSection
  permission?: Permission
}

export const BLOCKS: Record<BlockKind, BlockDefinition> = {
  leads_received: { size: 'sm', group: 'leads', section: 'core' },
  leads_delivered: { size: 'sm', group: 'leads', section: 'core' },
  leads_contacted: { size: 'sm', group: 'leads', section: 'core' },
  leads_qualified: { size: 'sm', group: 'leads', section: 'core' },
  leads_won: { size: 'sm', group: 'leads', section: 'core' },
  leads_pending: { size: 'sm', group: 'leads', section: 'core' },
  first_contact: { size: 'sm', group: 'leads', section: 'core' },
  guarantee: { size: 'md', group: 'marketing', section: 'core', permission: 'crm:guarantee:read' },
  leads_series: { size: 'lg', group: 'leads', section: 'core' },
  funnel: { size: 'md', group: 'leads', section: 'core' },
  leads_by_stage: { size: 'md', group: 'leads', section: 'core' },
  leads_by_source: { size: 'sm', group: 'marketing', section: 'core' },
  leads_by_campaign: { size: 'sm', group: 'marketing', section: 'core' },
  discard_reasons: { size: 'sm', group: 'marketing', section: 'core' },
  alerts: { size: 'md', group: 'leads', section: 'core' },
  recent_activity: { size: 'lg', group: 'activity', section: 'core' },
  revenue_won: { size: 'sm', group: 'sales', section: 'sales' },
  pipeline_value: { size: 'sm', group: 'sales', section: 'sales' },
  win_rate: { size: 'sm', group: 'sales', section: 'sales' },
  average_ticket: { size: 'sm', group: 'sales', section: 'sales' },
  won_by_owner: { size: 'md', group: 'sales', section: 'sales' },
  calls_and_meetings: { size: 'sm', group: 'activity', section: 'activity' },
  overdue_tasks: { size: 'sm', group: 'activity', section: 'activity' },
}

export const MAX_DASHBOARD_BLOCKS = 24

export const dashboardBlockSchema = z.object({
  id: z.string().trim().min(1).max(40),
  kind: blockKindSchema,
})

function hasUniqueValues(values: string[]) {
  return new Set(values).size === values.length
}

export const dashboardBlocksSchema = z
  .array(dashboardBlockSchema)
  .min(1)
  .max(MAX_DASHBOARD_BLOCKS)
  .refine((blocks) => hasUniqueValues(blocks.map((block) => block.kind)), { params: { reason: 'duplicateBlock' } })
  .refine((blocks) => hasUniqueValues(blocks.map((block) => block.id)), { params: { reason: 'duplicateBlockId' } })

export const dashboardLayoutSchema = z.object({
  blocks: dashboardBlocksSchema,
  isCustom: z.boolean(),
})

export const saveDashboardLayoutSchema = z.object({ blocks: dashboardBlocksSchema })

export function sectionsOf(kinds: BlockKind[]) {
  return new Set(kinds.map((kind) => BLOCKS[kind].section))
}

export type DashboardBlock = z.infer<typeof dashboardBlockSchema>
export type DashboardLayout = z.infer<typeof dashboardLayoutSchema>
export type SaveDashboardLayout = z.infer<typeof saveDashboardLayoutSchema>
