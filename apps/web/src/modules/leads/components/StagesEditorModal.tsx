import type { Stage } from '@hagalecrm/shared'
import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { LuPlus, LuSave } from 'react-icons/lu'
import { FormError } from '@/modules/core/components/form/FormError'
import { Modal } from '@/modules/core/components/Modal'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { SortableStageRow } from '@/modules/leads/components/SortableStageRow'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useSaveStages } from '@/modules/leads/hooks/pipeline.mutations'
import { moveRow, type StageProblem, type StageRow, stageProblemOf, toStageDraft, toStageRow } from '@/modules/leads/lib/stage-rows'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

const MAX_STAGES = 20
const DRAG_DISTANCE = 4

interface StagesEditorModalProps {
  crmId: string
  isOpen: boolean
  onClose: () => void
}

function useStageAnnouncements(rows: StageRow[]): Announcements {
  const t = useT(pipelineMessages)
  const nameOf = (key: string | number) => rows.find((row) => row.key === key)?.name || t('newStage')
  const positionOf = (key: string | number | undefined) => rows.findIndex((row) => row.key === key) + 1

  return {
    onDragStart: ({ active }) => t('stagePickedUp', { name: nameOf(active.id) }),
    onDragOver: ({ active, over }) => t('stageOverPosition', { name: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragEnd: ({ active, over }) => t('stageDropped', { name: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragCancel: ({ active }) => t('stageCancelled', { name: nameOf(active.id) }),
  }
}

function StagesForm({ crmId, stages, onSaved, onCancel }: { crmId: string; stages: Stage[]; onSaved: () => void; onCancel: () => void }) {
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

export function StagesEditorModal({ crmId, isOpen, onClose }: StagesEditorModalProps) {
  const t = useT(pipelineMessages)
  const stagesQuery = useQuery(leadsQueries.stages(crmId))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('stagesTitle')} size="wide">
      {isOpen && stagesQuery.data ? (
        <StagesForm key={stagesQuery.dataUpdatedAt} crmId={crmId} stages={stagesQuery.data} onSaved={onClose} onCancel={onClose} />
      ) : (
        <Skeleton className="h-64 w-full" />
      )}
    </Modal>
  )
}
