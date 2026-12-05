import type { AgencyCrmSummary } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuBuilding2, LuPlus, LuRotateCcw, LuSearchX, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { CrmStatusBadge } from '@/modules/agency-crms/components/CrmStatusBadge'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { agencyCrmPath, newAgencyCrmPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { CRMS_PAGE_SIZE } from '@/modules/agency-crms/services/agency-crms.service'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button, ButtonLink } from '@/modules/core/design-system/Button'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate, formatMoney, formatNumber } from '@/modules/core/utils/format'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'

function useCrmColumns(agencyId: string): Column<AgencyCrmSummary>[] {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()

  return [
    {
      key: 'name',
      header: t('columnCrm'),
      cell: (crm) => (
        <Link to={agencyCrmPath(agencyId, crm.id)} className="font-semibold underline-offset-4 hover:underline">
          {crm.name}
        </Link>
      ),
    },
    { key: 'status', header: t('columnStatus'), cell: (crm) => <CrmStatusBadge status={crm.status} /> },
    {
      key: 'guarantee',
      header: t('columnGuarantee'),
      align: 'end',
      cell: (crm) =>
        crm.agreement ? (
          t('perMonth', { count: formatNumber(crm.agreement.guaranteedLeadsPerMonth, locale) })
        ) : (
          <span className="text-muted">{t('noAgreement')}</span>
        ),
    },
    {
      key: 'price',
      header: t('columnPrice'),
      align: 'end',
      cell: (crm) =>
        crm.agreement ? (
          formatMoney(crm.agreement.monthlyPriceCents, crm.agreement.currency, locale)
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    { key: 'created', header: t('columnCreated'), cell: (crm) => formatLongDate(crm.createdAt, locale) },
  ]
}

export function AgencyCrmsPage() {
  const t = useT(agencyCrmsMessages)
  const agency = useCurrentWorkspace()
  const [search] = useSearchParamState('q')
  const [pageParam, setPageParam] = useSearchParamState('page')
  const patchSearchParams = useSearchParamsPatch()
  const page = Math.max(1, Number(pageParam) || 1)
  const debouncedSearch = useDebouncedValue(search.trim())
  const crmsQuery = useQuery(agencyCrmsQueries.list(agency.id, { search: debouncedSearch, page }))
  const columns = useCrmColumns(agency.id)

  const changeSearch = (value: string) => {
    patchSearchParams({ q: value, page: '' })
  }

  const newCrmLink = (
    <ButtonLink to={newAgencyCrmPath(agency.id)} icon={<LuPlus aria-hidden />}>
      {t('newCrm')}
    </ButtonLink>
  )

  const emptyState = debouncedSearch ? (
    <StateMessage icon={<LuSearchX aria-hidden className="size-5" />} title={t('noMatchesTitle')} body={t('noMatchesBody')} />
  ) : (
    <StateMessage icon={<LuBuilding2 aria-hidden className="size-5" />} title={t('emptyTitle')} body={t('emptyBody')} />
  )

  return (
    <>
      <PageHeader
        title={t('listTitle')}
        description={t('listDescription')}
        actions={<Can permission="agency:crms:manage">{newCrmLink}</Can>}
      />

      <div className="flex flex-col gap-4">
        <SearchInput label={t('searchCrms')} value={search} onValueChange={changeSearch} className="w-full sm:w-80" />

        {crmsQuery.isError && !crmsQuery.data ? (
          <StateMessage
            tone="danger"
            icon={<LuTriangleAlert aria-hidden className="size-5" />}
            title={t('loadFailedTitle')}
            body={t('loadFailedBody')}
            action={
              <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => crmsQuery.refetch()}>
                {t('retry')}
              </Button>
            }
          />
        ) : (
          <div>
            <DataTable
              caption={t('tableCaption')}
              columns={columns}
              rows={crmsQuery.data?.items ?? []}
              getRowKey={(crm) => crm.id}
              isLoading={crmsQuery.isPending}
              isRefreshing={crmsQuery.isPlaceholderData}
              emptyState={emptyState}
            />
            <Pagination
              page={page}
              pageSize={CRMS_PAGE_SIZE}
              total={crmsQuery.data?.total ?? 0}
              onPageChange={(nextPage) => setPageParam(String(nextPage))}
            />
          </div>
        )}
      </div>
    </>
  )
}
