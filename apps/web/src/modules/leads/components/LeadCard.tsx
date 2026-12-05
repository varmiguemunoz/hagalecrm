import type { Lead } from '@hagalecrm/shared'
import { useDraggable } from '@dnd-kit/core'
import type { ReactNode } from 'react'
import { LuGripVertical } from 'react-icons/lu'
import { Link } from 'react-router'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { formatMoney, formatPhone } from '@/modules/core/utils/format'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface LeadCardContentProps {
  crmId: string
  lead: Lead
  ownerName: string | null
  handle: ReactNode
}

function LeadCardContent({ crmId, lead, ownerName, handle }: LeadCardContentProps) {
  const t = useT(pipelineMessages)
  const { locale } = useLocale()
  const contact = lead.phone ? formatPhone(lead.phone) : lead.email

  return (
    <div className="flex items-start gap-1.5">
      {handle}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1">
        <Link to={leadPath(crmId, lead.id)} draggable={false} className="truncate font-semibold underline-offset-4 hover:underline">
          {lead.name}
        </Link>
        {lead.company && <span className="truncate text-sm text-muted">{lead.company}</span>}
        {contact && <span className="truncate text-sm text-muted tabular-nums">{contact}</span>}
        <span className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{ownerName ?? t('unassigned')}</span>
          {lead.valueCents !== null && (
            <span className="shrink-0 font-semibold text-ink tabular-nums">{formatMoney(lead.valueCents, lead.currency, locale)}</span>
          )}
        </span>
      </div>
    </div>
  )
}

const cardClasses = 'rounded-ui border border-line bg-surface p-2 pr-3 select-none'
const handleClasses = 'grid h-8 w-6 shrink-0 cursor-grab place-items-center rounded-ui text-muted hover:bg-sunken hover:text-ink'

interface LeadCardProps {
  crmId: string
  lead: Lead
  ownerName: string | null
}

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

export function LeadCardPreview({ crmId, lead, ownerName }: LeadCardProps) {
  const handle = (
    <span className={handleClasses}>
      <LuGripVertical aria-hidden className="size-4" />
    </span>
  )

  return (
    <div className={cn(cardClasses, 'cursor-grabbing shadow-[0_12px_40px_var(--app-shadow-color)]')}>
      <LeadCardContent crmId={crmId} lead={lead} ownerName={ownerName} handle={handle} />
    </div>
  )
}
