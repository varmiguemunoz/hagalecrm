import type { CrmDashboard } from '@hagalecrm/shared'
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useState } from 'react'
import { LuGripVertical } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'
import { DashboardBlockContent } from '@/modules/dashboards/components/blocks/DashboardBlockContent'
import { SortableBlock } from '@/modules/dashboards/components/blocks/SortableBlock'
import { useBlockAnnouncements } from '@/modules/dashboards/hooks/useBlockAnnouncements'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { DashboardEditor } from '@/modules/dashboards/types/dashboards.types'

interface BlockGridProps {
  crmId: string
  dashboard: CrmDashboard
  editor: DashboardEditor
  isRefreshing: boolean
}

const DRAG_DISTANCE = 6

export function BlockGrid({ crmId, dashboard, editor, isRefreshing }: BlockGridProps) {
  const t = useT(dashboardsMessages)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const announcements = useBlockAnnouncements(editor.blocks)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const dragged = editor.blocks.find((block) => block.id === draggedId)

  const startDrag = ({ active }: DragStartEvent) => setDraggedId(String(active.id))
  const endDrag = ({ active, over }: DragEndEvent) => {
    setDraggedId(null)
    if (over) editor.reorder(String(active.id), String(over.id))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{ announcements, screenReaderInstructions: { draggable: t('blockInstructions') } }}
      onDragStart={startDrag}
      onDragEnd={endDrag}
      onDragCancel={() => setDraggedId(null)}
    >
      <SortableContext items={editor.blocks.map((block) => block.id)} strategy={rectSortingStrategy}>
        <div
          aria-busy={isRefreshing}
          className={cn('grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-6', isRefreshing && 'opacity-60')}
        >
          {editor.blocks.map((block) => (
            <SortableBlock
              key={block.id}
              id={block.id}
              kind={block.kind}
              isEditing={editor.isEditing}
              onRemove={() => editor.remove(block.id)}
            >
              <DashboardBlockContent kind={block.kind} crmId={crmId} dashboard={dashboard} />
            </SortableBlock>
          ))}
        </div>
      </SortableContext>
      <DragOverlay>
        {dragged && (
          <div className="flex items-center gap-2 rounded-ui border border-accent bg-surface px-3 py-2 text-sm font-semibold shadow-lg">
            <LuGripVertical aria-hidden className="size-4 text-muted" />
            {t(`block_${dragged.kind}`)}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
