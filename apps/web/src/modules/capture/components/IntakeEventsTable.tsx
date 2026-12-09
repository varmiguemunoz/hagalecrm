import { intakeStatusSchema } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuInbox, LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { captureMessages } from '@/modules/capture/messages'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { usePageParams } from '@/modules/core/hooks/usePageParams'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { useEventColumns } from '@/modules/capture/hooks/useEventColumns'

export function IntakeEventsTable({ crmId }: { crmId: string }) {
  const t = useT(captureMessages)
  const [statusParam] = useSearchParamState('result')
  const patchSearchParams = useSearchParamsPatch()
  const status = intakeStatusSchema.safeParse(statusParam).data ?? ''
  const { page, pageSize, setPage, setPageSize } = usePageParams()
  const eventsQuery = useQuery(captureQueries.events(crmId, { status, page, pageSize }))
  const columns = useEventColumns(crmId)

  const statusOptions = [
    { value: '', label: t('allStatuses') },
    ...intakeStatusSchema.options.map((option) => ({ value: option, label: t(option) })),
  ]

  if (eventsQuery.isError && !eventsQuery.data) {
    return (
      <StateMessage
        tone="danger"
        icon={<LuTriangleAlert aria-hidden className="size-5" />}
        title={t('eventsFailedTitle')}
        body={t('eventsFailedBody')}
        action={
          <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => eventsQuery.refetch()}>
            {t('retry')}
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex">
        <FilterSelect
          label={t('filterStatus')}
          value={status}
          options={statusOptions}
          onChange={(value) => patchSearchParams({ result: value, page: '' })}
        />
      </div>
      <div>
        <DataTable
          caption={t('eventsCaption')}
          columns={columns}
          rows={eventsQuery.data?.items ?? []}
          getRowKey={(event) => event.id}
          isLoading={eventsQuery.isPending}
          isRefreshing={eventsQuery.isPlaceholderData}
          emptyState={
            <StateMessage icon={<LuInbox aria-hidden className="size-5" />} title={t('noEventsTitle')} body={t('noEventsBody')} />
          }
        />
        <Pagination
          page={page}
          pageSize={pageSize}
          total={eventsQuery.data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  )
}
