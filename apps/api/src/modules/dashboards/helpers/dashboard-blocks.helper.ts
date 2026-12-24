import { BLOCKS, can, type DashboardSection, placeBlocks, type Role, sectionsOf, templateBlocksOf } from '@hagalecrm/shared'
import type { CrmType } from '@/modules/workspaces'
import type { LayoutBlock, StoredBlock } from '@/modules/dashboards/types/dashboard-layout.types'

function templateLayoutOf(crmType: CrmType): LayoutBlock[] {
  return templateBlocksOf(crmType)
}

function isPlaced(block: StoredBlock): block is LayoutBlock {
  return [block.x, block.y, block.w, block.h].every((value) => typeof value === 'number')
}

function placedLayoutOf(blocks: StoredBlock[]): LayoutBlock[] {
  return blocks.every(isPlaced) ? blocks : placeBlocks(blocks)
}

function canSeeBlock(role: Role, { kind }: StoredBlock) {
  const permission = BLOCKS[kind].permission
  return permission === undefined || can(role, permission)
}

function visibleBlocks<Block extends StoredBlock>(role: Role, blocks: Block[]) {
  return blocks.filter((block) => canSeeBlock(role, block))
}

function needsSection(blocks: StoredBlock[], section: DashboardSection) {
  return sectionsOf(blocks.map((block) => block.kind)).has(section)
}

export { canSeeBlock, needsSection, placedLayoutOf, templateLayoutOf, visibleBlocks }
