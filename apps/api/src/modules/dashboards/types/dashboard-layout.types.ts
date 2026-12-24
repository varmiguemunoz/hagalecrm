import type { BlockKind } from '@hagalecrm/shared'

interface LayoutBlock {
  id: string
  kind: BlockKind
}

interface DashboardLayout {
  blocks: LayoutBlock[]
  isCustom: boolean
}

export type { DashboardLayout, LayoutBlock }
