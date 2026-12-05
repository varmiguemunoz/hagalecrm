import type { BoardColumn as BoardColumnData, BoardQuery, Lead, Stage } from '@hagalecrm/shared'
import {
  type Announcements,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useState } from 'react'
import { LuArchiveX } from 'react-icons/lu'
import { useViewportFill } from '@/modules/core/hooks/useViewportFill'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { BoardColumn } from '@/modules/leads/components/BoardColumn'
import { DiscardLeadDialog } from '@/modules/leads/components/DiscardLeadDialog'
import { LeadCardPreview } from '@/modules/leads/components/LeadCard'
import { WonDialog } from '@/modules/leads/components/WonDialog'
import { useMoveLead } from '@/modules/leads/hooks/pipeline.mutations'
import { columnKeyboardCoordinates } from '@/modules/leads/lib/column-keyboard-coordinates'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

const DISCARD_ZONE = 'discard'
const DRAG_DISTANCE = 6

interface DragData {
  lead?: Lead
  stage?: Stage
}

const leadOf = (data: { current?: DragData } | undefined) => data?.current?.lead
const stageOf = (data: { current?: DragData } | undefined) => data?.current?.stage

function useAnnouncements(): Announcements {
  const t = useT(pipelineMessages)
  const nameOf = (data: { current?: DragData }) => leadOf(data)?.name ?? ''

  return {
    onDragStart: ({ active }) => t('pickedUp', { name: nameOf(active.data) }),
    onDragOver: ({ active, over }) => {
      if (over?.id === DISCARD_ZONE) return t('overDiscard', { name: nameOf(active.data) })
      const stage = stageOf(over?.data)
      return stage ? t('overStage', { name: nameOf(active.data), stage: stage.name }) : undefined
    },
    onDragEnd: ({ active, over }) => {
      const stage = stageOf(over?.data)
      if (stage) return t('droppedStage', { name: nameOf(active.data), stage: stage.name })
      return over?.id === DISCARD_ZONE
        ? t('overDiscard', { name: nameOf(active.data) })
        : t('droppedNowhere', { name: nameOf(active.data) })
    },
    onDragCancel: ({ active }) => t('cancelled', { name: nameOf(active.data) }),
  }
}

function DiscardZone({ isVisible }: { isVisible: boolean }) {
  const t = useT(pipelineMessages)
  const { setNodeRef, isOver } = useDroppable({ id: DISCARD_ZONE, data: { kind: 'discard' } })

  return (
    <div
      ref={setNodeRef}
      aria-hidden={!isVisible}
      className={cn(
        'fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-dashed px-6 py-3 font-semibold transition-opacity',
        isOver ? 'border-danger bg-danger-soft text-danger' : 'border-line-strong bg-surface text-muted',
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <LuArchiveX aria-hidden className="size-5" />
      {t('discardZone')}
    </div>
  )
}

interface PipelineBoardProps {
  crmId: string
  stages: Stage[]
  columns: BoardColumnData[]
  filter: BoardQuery
  ownerName: (userId: string | null) => string | null
}

export function PipelineBoard({ crmId, stages, columns, filter, ownerName }: PipelineBoardProps) {
  const t = useT(pipelineMessages)
  const { attach: attachBoard, height: boardHeight } = useViewportFill()
  const moveLead = useMoveLead(crmId, filter)
  const announcements = useAnnouncements()
  const [activeLead, setActiveLead] = useState<Lead | null>(null)
  const [leadToWin, setLeadToWin] = useState<{ lead: Lead; stage: Stage } | null>(null)
  const [leadToDiscard, setLeadToDiscard] = useState<Lead | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
    useSensor(KeyboardSensor, { coordinateGetter: columnKeyboardCoordinates }),
  )

  const startDrag = ({ active }: DragStartEvent) => setActiveLead(leadOf(active.data) ?? null)

  const endDrag = ({ active, over }: DragEndEvent) => {
    setActiveLead(null)
    const lead = leadOf(active.data)
    if (!lead || !over) return
    if (over.id === DISCARD_ZONE) return setLeadToDiscard(lead)

    const stage = stageOf(over.data)
    if (!stage || stage.id === lead.stageId) return
    if (stage.category === 'won') return setLeadToWin({ lead, stage })
    moveLead.mutate({ lead, stage, stageId: stage.id })
  }

  const confirmWin = (valueCents: number | null) => {
    if (leadToWin) moveLead.mutate({ ...leadToWin, stageId: leadToWin.stage.id, valueCents })
    setLeadToWin(null)
  }

  return (
    <DndContext
      sensors={sensors}
      accessibility={{ announcements, screenReaderInstructions: { draggable: t('instructions') } }}
      onDragStart={startDrag}
      onDragEnd={endDrag}
      onDragCancel={() => setActiveLead(null)}
    >
      <div
        ref={attachBoard}
        role="region"
        aria-label={t('board')}
        tabIndex={-1}
        style={{ height: boardHeight }}
        className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0"
      >
        {stages.map((stage) => (
          <BoardColumn
            key={stage.id}
            crmId={crmId}
            stage={stage}
            column={columns.find((column) => column.stageId === stage.id)}
            ownerName={ownerName}
          />
        ))}
      </div>
      <DiscardZone isVisible={activeLead !== null} />
      <DragOverlay dropAnimation={null}>
        {activeLead && <LeadCardPreview crmId={crmId} lead={activeLead} ownerName={ownerName(activeLead.ownerId)} />}
      </DragOverlay>
      <WonDialog lead={leadToWin?.lead ?? null} onConfirm={confirmWin} onClose={() => setLeadToWin(null)} />
      {leadToDiscard && <DiscardLeadDialog crmId={crmId} lead={leadToDiscard} isOpen onClose={() => setLeadToDiscard(null)} />}
    </DndContext>
  )
}
