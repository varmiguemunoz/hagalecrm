import { stageCategorySchema } from '@hagalecrm/shared'
import { useSortable } from '@dnd-kit/sortable'
import { LuGripVertical, LuTrash2 } from 'react-icons/lu'
import { controlClasses } from '@/modules/core/components/form/FieldFrame'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import type { StageRow } from '@/modules/leads/lib/stage-rows'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface SortableStageRowProps {
  row: StageRow
  position: number
  canRemove: boolean
  onChange: (changes: Partial<StageRow>) => void
  onRemove: () => void
}

export function SortableStageRow({ row, position, canRemove, onChange, onRemove }: SortableStageRowProps) {
  const t = useT(pipelineMessages)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: row.key })
  const name = row.name || t('newStage')
  const categories = stageCategorySchema.options

  return (
    <li
      ref={setNodeRef}
      style={{ transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined, transition }}
      className={cn(
        'flex flex-wrap items-center gap-2 bg-surface px-2 py-2.5 sm:flex-nowrap',
        isDragging && 'relative z-10 rounded-ui shadow-lg ring-1 ring-accent',
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={t('dragStage', { name })}
        className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-ui text-muted hover:bg-sunken hover:text-ink active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <LuGripVertical aria-hidden className="size-4" />
      </button>
      <span className="label-text w-5 shrink-0 text-center text-muted">{position}</span>
      <input
        aria-label={t('stageName', { position })}
        value={row.name}
        maxLength={40}
        placeholder={t('newStage')}
        onChange={(event) => onChange({ name: event.target.value })}
        className={cn(controlClasses, 'h-9 min-w-0 flex-1 basis-40')}
      />
      <select
        aria-label={t('stageCategory', { position })}
        value={row.category}
        onChange={(event) => onChange({ category: stageCategorySchema.parse(event.target.value) })}
        className={cn(controlClasses, 'h-9 w-36 shrink-0')}
      >
        {categories.map((category) => (
          <option key={category} value={category}>
            {t(category)}
          </option>
        ))}
      </select>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('removeStage', { name })}
        icon={<LuTrash2 aria-hidden />}
        disabled={!canRemove}
        onClick={onRemove}
      />
    </li>
  )
}
