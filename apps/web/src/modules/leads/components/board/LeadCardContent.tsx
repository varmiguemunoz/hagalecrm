import type { Lead } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatPhone } from '@/modules/core/lib/format'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface LeadCardContentProps {
  crmId: string
  lead: Lead
  ownerName: string | null
  handle: ReactNode
}

export function LeadCardContent({ crmId, lead, ownerName, handle }: LeadCardContentProps) {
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
