import type { Lead } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuInbox, LuPlus, LuRotateCcw, LuSearchX, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate, formatPhone } from '@/modules/core/utils/format'
import { LeadFormDrawer } from '@/modules/leads/components/LeadFormDrawer'
import { LeadsFilters } from '@/modules/leads/components/LeadsFilters'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { useLeadFilters } from '@/modules/leads/hooks/useLeadFilters'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'
import { LEADS_PAGE_SIZE } from '@/modules/leads/services/leads.service'
import { useCurrentWorkspace } from '@/modules/workspaces'

const muted = <span className="text-muted">—</span>

function useLeadColumns(crmId: string): Column<Lead>[] {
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

export function LeadsPage() {
  const t = useT(leadsMessages)
  const crm = useCurrentWorkspace()
  const filters = useLeadFilters()
  const leadsQuery = useQuery(leadsQueries.list(crm.id, filters.filter))
  const columns = useLeadColumns(crm.id)
  const [isCreating, setIsCreating] = useState(false)

  const newLeadButton = (
    <Button icon={<LuPlus aria-hidden />} onClick={() => setIsCreating(true)}>
      {t('newLead')}
    </Button>
  )

  const emptyState = filters.hasFilters ? (
    <StateMessage icon={<LuSearchX aria-hidden className="size-5" />} title={t('noMatchesTitle')} body={t('noMatchesBody')} />
  ) : (
    <StateMessage icon={<LuInbox aria-hidden className="size-5" />} title={t('emptyTitle')} body={t('emptyBody')} action={newLeadButton} />
  )

  return (
    <>
      <PageHeader title={t('listTitle')} description={t('listDescription')} actions={newLeadButton} />

      <div className="flex flex-col gap-4">
        <LeadsFilters crmId={crm.id} filters={filters} />

        {leadsQuery.isError && !leadsQuery.data ? (
          <StateMessage
            tone="danger"
            icon={<LuTriangleAlert aria-hidden className="size-5" />}
            title={t('loadFailedTitle')}
            body={t('loadFailedBody')}
            action={
              <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => leadsQuery.refetch()}>
                {t('retry')}
              </Button>
            }
          />
        ) : (
          <div>
            <DataTable
              caption={t('tableCaption')}
              columns={columns}
              rows={leadsQuery.data?.items ?? []}
              getRowKey={(lead) => lead.id}
              isLoading={leadsQuery.isPending}
              isRefreshing={leadsQuery.isPlaceholderData}
              emptyState={emptyState}
              loadingRowCount={8}
            />
            <Pagination
              page={filters.filter.page}
              pageSize={LEADS_PAGE_SIZE}
              total={leadsQuery.data?.total ?? 0}
              onPageChange={filters.setPage}
            />
          </div>
        )}
      </div>

      <LeadFormDrawer crmId={crm.id} lead={null} isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </>
  )
}
