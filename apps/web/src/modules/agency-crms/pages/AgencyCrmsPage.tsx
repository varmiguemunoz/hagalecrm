import { useQuery } from '@tanstack/react-query'
import { LuBuilding2, LuPlus, LuRotateCcw, LuSearchX, LuTriangleAlert } from 'react-icons/lu'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { newAgencyCrmPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { usePageParams } from '@/modules/core/hooks/usePageParams'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { useAgencyCrmColumns } from '@/modules/agency-crms/hooks/useAgencyCrmColumns'

export function AgencyCrmsPage() {
  const t = useT(agencyCrmsMessages)
  const agency = useCurrentWorkspace()
  const [search] = useSearchParamState('q')
  const patchSearchParams = useSearchParamsPatch()
  const { page, pageSize, setPage, setPageSize } = usePageParams()
  const debouncedSearch = useDebouncedValue(search.trim())
  const crmsQuery = useQuery(agencyCrmsQueries.list(agency.id, { search: debouncedSearch, page, pageSize }))
  const columns = useAgencyCrmColumns(agency.id)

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
              pageSize={pageSize}
              total={crmsQuery.data?.total ?? 0}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>
    </>
  )
}
