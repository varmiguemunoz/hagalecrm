import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuInbox, LuPlus, LuRotateCcw, LuSearchX, LuTriangleAlert } from 'react-icons/lu'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { LeadFormDrawer } from '@/modules/leads/components/lead-form/LeadFormDrawer'
import { LeadListItem } from '@/modules/leads/components/LeadListItem'
import { LeadsFilters } from '@/modules/leads/components/LeadsFilters'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useLeadFilters } from '@/modules/leads/hooks/useLeadFilters'
import { leadsMessages } from '@/modules/leads/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { useLeadColumns } from '@/modules/leads/hooks/useLeadColumns'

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
    <StateMessage icon={<LuInbox aria-hidden className="size-5" />} title={t('emptyTitle')} body={t('emptyBody')} />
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
              renderCard={(lead) => <LeadListItem crmId={crm.id} lead={lead} />}
              isLoading={leadsQuery.isPending}
              isRefreshing={leadsQuery.isPlaceholderData}
              emptyState={emptyState}
              loadingRowCount={8}
            />
            <Pagination
              page={filters.filter.page}
              pageSize={filters.filter.pageSize}
              total={leadsQuery.data?.total ?? 0}
              onPageChange={filters.setPage}
              onPageSizeChange={filters.setPageSize}
            />
          </div>
        )}
      </div>

      <LeadFormDrawer crmId={crm.id} lead={null} isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </>
  )
}
