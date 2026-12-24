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

export const MAX_DASHBOARD_BLOCKS = 16
export const GRID_COLUMNS = 12
export const MAX_BLOCK_HEIGHT = 12

export interface BlockSizeRule {
  w: number
  h: number
  minW: number
  minH: number
}

export const BLOCK_SIZES: Record<BlockSize, BlockSizeRule> = {
  sm: { w: 4, h: 3, minW: 3, minH: 3 },
  md: { w: 6, h: 6, minW: 4, minH: 4 },
  lg: { w: 12, h: 6, minW: 6, minH: 4 },
}

export function sizeRuleOf(kind: BlockKind) {
  return BLOCK_SIZES[BLOCKS[kind].size]
}

const gridNumberSchema = z.number().int().min(0).max(1000)

interface GridBox {
  kind: BlockKind
  x: number
  y: number
  w: number
  h: number
}

function fitsTheGrid({ kind, x, w, h }: GridBox) {
  const { minW, minH } = sizeRuleOf(kind)
  return w >= minW && x + w <= GRID_COLUMNS && h >= minH && h <= MAX_BLOCK_HEIGHT
}

function overlaps(first: GridBox, second: GridBox) {
  const apartSideways = first.x + first.w <= second.x || second.x + second.w <= first.x
  const apartVertically = first.y + first.h <= second.y || second.y + second.h <= first.y
  return !apartSideways && !apartVertically
}

function hasNoOverlap(blocks: GridBox[]) {
  return blocks.every((block, index) => blocks.slice(index + 1).every((other) => !overlaps(block, other)))
}

export const dashboardBlockSchema = z
  .object({
    id: z.string().trim().min(1).max(40),
    kind: blockKindSchema,
    x: gridNumberSchema,
    y: gridNumberSchema,
    w: gridNumberSchema,
    h: gridNumberSchema,
  })
  .refine(fitsTheGrid, { params: { reason: 'blockSize' } })

function hasUniqueValues(values: string[]) {
  return new Set(values).size === values.length
}

export const dashboardBlocksSchema = z
  .array(dashboardBlockSchema)
  .min(1)
  .max(MAX_DASHBOARD_BLOCKS)
  .refine((blocks) => hasUniqueValues(blocks.map((block) => block.kind)), { params: { reason: 'duplicateBlock' } })
  .refine((blocks) => hasUniqueValues(blocks.map((block) => block.id)), { params: { reason: 'duplicateBlockId' } })
  .refine(hasNoOverlap, { params: { reason: 'blocksOverlap' } })

export const dashboardLayoutSchema = z.object({
  blocks: dashboardBlocksSchema,
  isCustom: z.boolean(),
})

export const saveDashboardLayoutSchema = z.object({ blocks: dashboardBlocksSchema })

export function sectionsOf(kinds: BlockKind[]) {
  return new Set(kinds.map((kind) => BLOCKS[kind].section))
}

export type DashboardBlock = z.infer<typeof dashboardBlockSchema>

export interface UnplacedBlock {
  id: string
  kind: BlockKind
}

export function placeBlocks(blocks: UnplacedBlock[]): DashboardBlock[] {
  const placed: DashboardBlock[] = []
  let x = 0
  let y = 0
  let rowHeight = 0
  for (const { id, kind } of blocks) {
    const { w, h } = sizeRuleOf(kind)
    if (x + w > GRID_COLUMNS) {
      x = 0
      y += rowHeight
      rowHeight = 0
    }
    placed.push({ id, kind, x, y, w, h })
    x += w
    rowHeight = Math.max(rowHeight, h)
  }
  return placed
}
export type DashboardLayout = z.infer<typeof dashboardLayoutSchema>
export type SaveDashboardLayout = z.infer<typeof saveDashboardLayoutSchema>
