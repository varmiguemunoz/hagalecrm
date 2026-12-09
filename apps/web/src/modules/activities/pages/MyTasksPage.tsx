import { taskStatusSchema } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuCircleCheck, LuListChecks, LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { activitiesMessages } from '@/modules/activities/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { usePageParams } from '@/modules/core/hooks/usePageParams'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { useTaskColumns } from '@/modules/activities/hooks/useTaskColumns'

export function MyTasksPage() {
  const t = useT(activitiesMessages)
  const crm = useCurrentWorkspace()
  const [statusParam] = useSearchParamState('status')
  const patchSearchParams = useSearchParamsPatch()
  const status = taskStatusSchema.catch('pending').parse(statusParam)
  const { page, pageSize, setPage, setPageSize } = usePageParams()
  const tasksQuery = useQuery(activitiesQueries.myTasks(crm.id, { status, page, pageSize }))
  const columns = useTaskColumns(crm.id)
  const isPending = status === 'pending'

  const emptyState = isPending ? (
    <StateMessage icon={<LuListChecks aria-hidden className="size-5" />} title={t('noPendingTitle')} body={t('noPendingBody')} />
  ) : (
    <StateMessage icon={<LuCircleCheck aria-hidden className="size-5" />} title={t('noCompletedTitle')} body={t('noCompletedBody')} />
  )

  return (
    <>
      <PageHeader title={t('tasksTitle')} description={t('tasksDescription')} />
      <div className="flex flex-col gap-4">
        <nav aria-label={t('tasksTabs')} className="flex gap-1">
          {taskStatusSchema.options.map((option) => (
            <button
              key={option}
              type="button"
              aria-current={status === option ? 'page' : undefined}
              onClick={() => patchSearchParams({ status: option === 'pending' ? '' : option, page: '' })}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-semibold transition-colors',
                status === option ? 'bg-ink text-paper' : 'text-muted hover:bg-sunken hover:text-ink',
              )}
            >
              {t(option)}
            </button>
          ))}
        </nav>

        {tasksQuery.isError && !tasksQuery.data ? (
          <StateMessage
            tone="danger"
            icon={<LuTriangleAlert aria-hidden className="size-5" />}
            title={t('tasksLoadFailedTitle')}
            body={t('tasksLoadFailedBody')}
            action={
              <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => tasksQuery.refetch()}>
                {t('retry')}
              </Button>
            }
          />
        ) : (
          <div>
            <DataTable
              caption={t('tasksCaption')}
              columns={columns}
              rows={tasksQuery.data?.items ?? []}
              getRowKey={(task) => task.id}
              isLoading={tasksQuery.isPending}
              isRefreshing={tasksQuery.isPlaceholderData}
              emptyState={emptyState}
            />
            <Pagination
              page={page}
              pageSize={pageSize}
              total={tasksQuery.data?.total ?? 0}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>
    </>
  )
}
