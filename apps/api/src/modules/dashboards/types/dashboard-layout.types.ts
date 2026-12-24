import type { BlockKind } from '@hagalecrm/shared'

interface LayoutBlock {
  id: string
  kind: BlockKind
  x: number
  y: number
  w: number
  h: number
}

interface StoredBlock {
  id: string
  kind: BlockKind
  x?: number
  y?: number
  w?: number
  h?: number
}

interface DashboardLayout {
  blocks: LayoutBlock[]
  isCustom: boolean
}

export type { DashboardLayout, LayoutBlock, StoredBlock }
