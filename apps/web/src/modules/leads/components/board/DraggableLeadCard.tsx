import { useDraggable } from '@dnd-kit/core'
import { LuGripVertical } from 'react-icons/lu'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import type { LeadCardProps } from '@/modules/leads/types/leads.types'
import { cardClasses, handleClasses } from '@/modules/leads/lib/lead-card-classes'
import { LeadCardContent } from '@/modules/leads/components/board/LeadCardContent'

export function DraggableLeadCard({ crmId, lead, ownerName }: LeadCardProps) {
  const t = useT(pipelineMessages)
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useDraggable({ id: lead.id, data: { lead } })

  const handle = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      {...attributes}
      onKeyDown={(event) => listeners?.onKeyDown?.(event)}
      aria-label={t('dragHandle', { name: lead.name })}
      className={handleClasses}
    >
      <LuGripVertical aria-hidden className="size-4" />
    </button>
  )

  return (
    <div
      ref={setNodeRef}
      onPointerDown={(event) => listeners?.onPointerDown?.(event)}
      className={cn(cardClasses, 'touch-none', isDragging && 'opacity-40')}
    >
      <LeadCardContent crmId={crmId} lead={lead} ownerName={ownerName} handle={handle} />
    </div>
  )
}
