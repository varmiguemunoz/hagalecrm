import type { BlockKind } from '@hagalecrm/shared'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { LuGripVertical, LuX } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'
import { spanClassOf } from '@/modules/dashboards/lib/dashboard-editor'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface SortableBlockProps {
  id: string
  kind: BlockKind
  isEditing: boolean
  onRemove: () => void
  children: ReactNode
}

const CONTROL_CLASS = 'grid size-8 shrink-0 place-items-center rounded-ui text-muted hover:bg-sunken hover:text-ink'

export function SortableBlock({ id, kind, isEditing, onRemove, children }: SortableBlockProps) {
  const t = useT(dashboardsMessages)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: !isEditing,
  })
  const label = t(`block_${kind}`)

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('flex min-w-0 flex-col gap-2', spanClassOf(kind), isDragging && 'opacity-40')}
    >
      {isEditing && (
        <div className="flex items-center gap-1 rounded-ui border border-line-strong bg-paper px-1 py-1">
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label={t('dragBlock', { block: label })}
            className={cn(CONTROL_CLASS, 'cursor-grab touch-none active:cursor-grabbing')}
            {...attributes}
            {...listeners}
          >
            <LuGripVertical aria-hidden className="size-4" />
          </button>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label}</span>
          <button type="button" className={CONTROL_CLASS} onClick={onRemove} aria-label={t('removeBlock', { block: label })}>
            <LuX aria-hidden className="size-4" />
          </button>
        </div>
      )}
      <div className="flex-1">{children}</div>
    </div>
  )
}
