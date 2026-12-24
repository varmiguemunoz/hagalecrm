import {
  BLOCKS,
  type BlockGroup,
  type BlockKind,
  blockKindSchema,
  can,
  type DashboardBlock,
  GRID_COLUMNS,
  MAX_BLOCK_HEIGHT,
  MAX_DASHBOARD_BLOCKS,
  type Role,
  sizeRuleOf,
} from '@hagalecrm/shared'
import { type Layout, type LayoutItem, verticalCompactor } from 'react-grid-layout'

export const BLOCK_GROUPS: readonly BlockGroup[] = ['leads', 'sales', 'activity', 'marketing']

export function gridItemOf({ id, kind, x, y, w, h }: DashboardBlock): LayoutItem {
  const { minW, minH } = sizeRuleOf(kind)
  return { i: id, x, y, w, h, minW, minH, maxW: GRID_COLUMNS, maxH: MAX_BLOCK_HEIGHT }
}

export function arrangeBlocks(blocks: DashboardBlock[], layout: Layout) {
  const itemOf = new Map(layout.map((item) => [item.i, item]))
  return blocks.map((block) => {
    const item = itemOf.get(block.id)
    return item ? { ...block, x: item.x, y: item.y, w: item.w, h: item.h } : block
  })
}

export const BLOCK_COMPACTOR = verticalCompactor

export function compactBlocks(blocks: DashboardBlock[]) {
  return arrangeBlocks(blocks, BLOCK_COMPACTOR.compact(blocks.map(gridItemOf), GRID_COLUMNS))
}

export function readingOrder(blocks: DashboardBlock[]) {
  return [...blocks].sort((first, second) => first.y - second.y || first.x - second.x)
}

export function removeBlock(blocks: DashboardBlock[], id: string) {
  return compactBlocks(blocks.filter((block) => block.id !== id))
}

export function canAddBlock(blocks: DashboardBlock[]) {
  return blocks.length < MAX_DASHBOARD_BLOCKS
}

function bottomOf(blocks: DashboardBlock[]) {
  return Math.max(0, ...blocks.map((block) => block.y + block.h))
}

export function addBlock(blocks: DashboardBlock[], kind: BlockKind) {
  if (!canAddBlock(blocks) || blocks.some((block) => block.kind === kind)) return blocks
  const { w, h } = sizeRuleOf(kind)
  return [...blocks, { id: kind, kind, x: 0, y: bottomOf(blocks), w, h }]
}

export function availableBlocks(blocks: DashboardBlock[], role: Role, group: BlockGroup) {
  const used = new Set(blocks.map((block) => block.kind))
  return blockKindSchema.options.filter((kind) => {
    const definition = BLOCKS[kind]
    const isAllowed = !definition.permission || can(role, definition.permission)
    return definition.group === group && isAllowed && !used.has(kind)
  })
}
