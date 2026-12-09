import { LuGripVertical } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import type { LeadCardProps } from '@/modules/leads/types/leads.types'
import { cardClasses, handleClasses } from '@/modules/leads/lib/lead-card-classes'
import { LeadCardContent } from '@/modules/leads/components/board/LeadCardContent'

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
