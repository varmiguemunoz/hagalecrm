import type { BoardColumn as BoardColumnData, BoardQuery, Lead, Stage } from '@hagalecrm/shared'
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useState } from 'react'
import { useViewportFill } from '@/modules/core/hooks/useViewportFill'
import { useT } from '@/modules/core/lib/i18n'
import { BoardColumn } from '@/modules/leads/components/board/BoardColumn'
import { DiscardLeadDialog } from '@/modules/leads/components/dialogs/DiscardLeadDialog'
import { WonDialog } from '@/modules/leads/components/dialogs/WonDialog'
import { useMoveLead } from '@/modules/leads/hooks/pipeline.mutations'
import { columnKeyboardCoordinates } from '@/modules/leads/lib/column-keyboard-coordinates'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { leadOf, stageOf, DISCARD_ZONE } from '@/modules/leads/lib/board'
import { useBoardAnnouncements } from '@/modules/leads/hooks/useBoardAnnouncements'
import { DiscardZone } from '@/modules/leads/components/board/DiscardZone'
import { LeadCardPreview } from '@/modules/leads/components/board/LeadCardPreview'
const DRAG_DISTANCE = 6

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
  const announcements = useBoardAnnouncements()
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
