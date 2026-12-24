import { arrayMove } from '@dnd-kit/sortable'
import {
  BLOCKS,
  type BlockGroup,
  type BlockKind,
  blockKindSchema,
  type BlockSize,
  can,
  type DashboardBlock,
  MAX_DASHBOARD_BLOCKS,
  type Role,
} from '@hagalecrm/shared'

const SPAN_CLASSES: Record<BlockSize, string> = {
  sm: 'lg:col-span-2',
  md: 'sm:col-span-2 lg:col-span-3',
  lg: 'sm:col-span-2 lg:col-span-6',
}

export const BLOCK_GROUPS: readonly BlockGroup[] = ['leads', 'sales', 'activity', 'marketing']

export function spanClassOf(kind: BlockKind) {
  return SPAN_CLASSES[BLOCKS[kind].size]
}

export function reorderBlocks(blocks: DashboardBlock[], activeId: string, overId: string) {
  const from = blocks.findIndex((block) => block.id === activeId)
  const to = blocks.findIndex((block) => block.id === overId)
  if (from < 0 || to < 0 || from === to) return blocks
  return arrayMove(blocks, from, to)
}

export function removeBlock(blocks: DashboardBlock[], id: string) {
  return blocks.filter((block) => block.id !== id)
}

export function canAddBlock(blocks: DashboardBlock[]) {
  return blocks.length < MAX_DASHBOARD_BLOCKS
}

export function addBlock(blocks: DashboardBlock[], kind: BlockKind) {
  if (!canAddBlock(blocks) || blocks.some((block) => block.kind === kind)) return blocks
  return [...blocks, { id: kind, kind }]
}

export function availableBlocks(blocks: DashboardBlock[], role: Role, group: BlockGroup) {
  const used = new Set(blocks.map((block) => block.kind))
  return blockKindSchema.options.filter((kind) => {
    const definition = BLOCKS[kind]
    const isAllowed = !definition.permission || can(role, definition.permission)
    return definition.group === group && isAllowed && !used.has(kind)
  })
}
