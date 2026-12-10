import type { Lead } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate, formatPhone } from '@/modules/core/lib/format'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'
import type { Column } from '@/modules/core/types/table.types'

export const muted = <span className="text-muted">—</span>

export function useLeadColumns(crmId: string): Column<Lead>[] {
  const t = useT(leadsMessages)
  const { locale } = useLocale()
  const { personName, stageName } = useCrmDirectory(crmId)

  return [
    {
      key: 'lead',
      header: t('columnLead'),
      cell: (lead) => (
        <span className="flex flex-col">
          <Link to={leadPath(crmId, lead.id)} className="font-semibold underline-offset-4 hover:underline">
            {lead.name}
          </Link>
          {lead.company && <span className="text-sm text-muted">{lead.company}</span>}
        </span>
      ),
    },
    {
      key: 'contact',
      header: t('columnContact'),
      cell: (lead) => (
        <span className="flex flex-col text-sm">
          {lead.phone && <span className="whitespace-nowrap tabular-nums">{formatPhone(lead.phone)}</span>}
          {lead.email && <span className="text-muted">{lead.email}</span>}
        </span>
      ),
    },
    {
      key: 'stage',
      header: t('columnStage'),
      cell: (lead) => (lead.status === 'discarded' ? <span className="text-muted">{t('discarded')}</span> : stageName(lead.stageId)),
    },
    {
      key: 'owner',
      header: t('columnOwner'),
      cell: (lead) => <span className={lead.ownerId ? undefined : 'text-muted'}>{personName(lead.ownerId)}</span>,
    },
    { key: 'source', header: t('columnSource'), cell: (lead) => lead.source ?? muted },
    { key: 'created', header: t('columnCreated'), cell: (lead) => formatLongDate(lead.createdAt, locale) },
  ]
}
