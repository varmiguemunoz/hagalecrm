import { BLOCKS, can, type DashboardSection, type Role, sectionsOf, templateBlocksOf } from '@hagalecrm/shared'
import type { CrmType } from '@/modules/workspaces'
import type { LayoutBlock } from '@/modules/dashboards/types/dashboard-layout.types'

function templateLayoutOf(crmType: CrmType): LayoutBlock[] {
  return templateBlocksOf(crmType)
}

function canSeeBlock(role: Role, { kind }: LayoutBlock) {
  const permission = BLOCKS[kind].permission
  return permission === undefined || can(role, permission)
}

function visibleBlocks(role: Role, blocks: LayoutBlock[]) {
  return blocks.filter((block) => canSeeBlock(role, block))
}

function needsSection(blocks: LayoutBlock[], section: DashboardSection) {
  return sectionsOf(blocks.map((block) => block.kind)).has(section)
}

export { canSeeBlock, needsSection, templateLayoutOf, visibleBlocks }
