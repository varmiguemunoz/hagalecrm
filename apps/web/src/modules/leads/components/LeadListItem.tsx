import type { Lead } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { Badge } from '@/modules/core/design-system/Badge'
import { formatLongDate, formatPhone } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { linkClasses } from '@/modules/core/lib/link-classes'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'

export function LeadListItem({ crmId, lead }: { crmId: string; lead: Lead }) {
  const t = useT(leadsMessages)
  const { locale } = useLocale()
  const { personName, stageName } = useCrmDirectory(crmId)
  const isDiscarded = lead.status === 'discarded'

  return (
    <article className="relative flex flex-col gap-1 p-4 transition-colors active:bg-surface">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 font-semibold wrap-anywhere">
          <Link to={leadPath(crmId, lead.id)} className="after:absolute after:inset-0">
            {lead.name}
          </Link>
        </h2>
        <Badge tone={isDiscarded ? 'warning' : 'neutral'}>{isDiscarded ? t('discarded') : stageName(lead.stageId)}</Badge>
      </div>
      {lead.company && <p className="text-sm wrap-anywhere text-muted">{lead.company}</p>}
      {lead.phone && (
        <a
          href={`tel:${lead.phone}`}
          className={`relative z-10 inline-flex min-h-11 items-center self-start pr-4 tabular-nums ${linkClasses}`}
        >
          {formatPhone(lead.phone)}
        </a>
      )}
      {lead.email && <p className="text-sm wrap-anywhere text-muted">{lead.email}</p>}
      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
        <span>{personName(lead.ownerId)}</span>
        {lead.source && <span className="wrap-anywhere">{lead.source}</span>}
        <time dateTime={lead.createdAt}>{formatLongDate(lead.createdAt, locale)}</time>
      </p>
    </article>
  )
}
