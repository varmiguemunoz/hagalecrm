import { type CrmDashboard, GRID_COLUMNS } from '@hagalecrm/shared'
import { GridLayout, useContainerWidth } from 'react-grid-layout'
import { cn } from '@/modules/core/lib/cn'
import { DashboardBlockContent } from '@/modules/dashboards/components/blocks/DashboardBlockContent'
import { GridBlock } from '@/modules/dashboards/components/blocks/GridBlock'
import { BLOCK_COMPACTOR, gridItemOf, readingOrder } from '@/modules/dashboards/lib/dashboard-editor'
import type { DashboardEditor } from '@/modules/dashboards/types/dashboards.types'

interface BlockGridProps {
  crmId: string
  dashboard: CrmDashboard
  editor: DashboardEditor
  isRefreshing: boolean
}

const GRID_MIN_WIDTH = 768
const ROW_HEIGHT = 40
const GAP = 16
const DRAG_THRESHOLD = 8
const RESIZE_HANDLES = ['e', 'w', 's', 'se', 'sw'] as const

export function BlockGrid({ crmId, dashboard, editor, isRefreshing }: BlockGridProps) {
  const { width, containerRef, mounted } = useContainerWidth()
  const blocks = readingOrder(editor.blocks)
  const isWide = width >= GRID_MIN_WIDTH
  const canEdit = editor.isEditing && isWide

  const blockOf = (block: (typeof blocks)[number]) => (
    <div key={block.id}>
      <GridBlock kind={block.kind} isEditing={canEdit} onRemove={() => editor.remove(block.id)}>
        <DashboardBlockContent kind={block.kind} crmId={crmId} dashboard={dashboard} />
      </GridBlock>
    </div>
  )

  return (
    <div ref={containerRef} aria-busy={isRefreshing} className={cn('block-grid transition-opacity', isRefreshing && 'opacity-60')}>
      {mounted && isWide && (
        <GridLayout
          width={width}
          layout={blocks.map(gridItemOf)}
          gridConfig={{ cols: GRID_COLUMNS, rowHeight: ROW_HEIGHT, margin: [GAP, GAP], containerPadding: [0, 0] }}
          dragConfig={{
            enabled: canEdit,
            bounded: true,
            threshold: DRAG_THRESHOLD,
            handle: '.block-drag-handle',
            cancel: '.block-no-drag',
          }}
          resizeConfig={{ enabled: canEdit, handles: [...RESIZE_HANDLES] }}
          compactor={BLOCK_COMPACTOR}
          onLayoutChange={(layout) => canEdit && editor.arrange(layout)}
        >
          {blocks.map(blockOf)}
        </GridLayout>
      )}
      {mounted && !isWide && <div className="flex flex-col gap-4">{blocks.map(blockOf)}</div>}
    </div>
  )
}
