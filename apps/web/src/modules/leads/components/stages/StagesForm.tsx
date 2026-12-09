import type { Stage } from '@hagalecrm/shared'
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { type FormEvent, useState } from 'react'
import { LuPlus, LuSave } from 'react-icons/lu'
import { FormError } from '@/modules/core/components/form/FormError'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { SortableStageRow } from '@/modules/leads/components/stages/SortableStageRow'
import { useSaveStages } from '@/modules/leads/hooks/pipeline.mutations'
import { moveRow, stageProblemOf, toStageDraft, toStageRow } from '@/modules/leads/lib/stage-rows'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import type { StageProblem, StageRow } from '@/modules/leads/types/leads.types'
import { useStageAnnouncements } from '@/modules/leads/hooks/useStageAnnouncements'

const MAX_STAGES = 20

export const DRAG_DISTANCE = 4

export function StagesForm({
  crmId,
  stages,
  onSaved,
  onCancel,
}: {
  crmId: string
  stages: Stage[]
  onSaved: () => void
  onCancel: () => void
}) {
  const t = useT(pipelineMessages)
  const saveStages = useSaveStages(crmId)
  const [rows, setRows] = useState(() => stages.map(toStageRow))
  const [problem, setProblem] = useState<StageProblem | null>(null)
  const announcements = useStageAnnouncements(rows)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const updateRow = (key: string, changes: Partial<StageRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...changes } : row)))
  const addRow = () => setRows((current) => [...current, { key: crypto.randomUUID(), name: '', category: 'in_progress' }])
  const removeRow = (key: string) => setRows((current) => current.filter((row) => row.key !== key))
  const endDrag = ({ active, over }: DragEndEvent) => {
    if (over) setRows((current) => moveRow(current, String(active.id), String(over.id)))
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    const found = stageProblemOf(rows)
    setProblem(found)
    if (!found) saveStages.mutate(rows.map(toStageDraft), { onSuccess: onSaved })
  }

  const failure = problem ? t(problem) : saveStages.isError ? t('stagesFailed') : undefined

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-4">
      <p className="text-sm text-muted">{t('stagesDescription')}</p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{ announcements, screenReaderInstructions: { draggable: t('stageInstructions') } }}
        onDragEnd={endDrag}
      >
        <SortableContext items={rows.map((row) => row.key)} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col divide-y divide-line rounded-ui border border-line">
            {rows.map((row, index) => (
              <SortableStageRow
                key={row.key}
                row={row}
                position={index + 1}
                canRemove={rows.length > 1}
                onChange={(changes) => updateRow(row.key, changes)}
                onRemove={() => removeRow(row.key)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        icon={<LuPlus aria-hidden />}
        disabled={rows.length >= MAX_STAGES}
        onClick={addRow}
      >
        {t('addStage')}
      </Button>
      <FormError message={failure} />
      <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
        <Button variant="ghost" onClick={onCancel} disabled={saveStages.isPending}>
          {t('cancel')}
        </Button>
        <Button type="submit" icon={<LuSave aria-hidden />} isLoading={saveStages.isPending}>
          {t('saveStages')}
        </Button>
      </div>
    </form>
  )
}
