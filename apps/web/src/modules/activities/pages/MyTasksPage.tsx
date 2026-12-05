import { type Activity, taskStatusSchema } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuCircleCheck, LuListChecks, LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { isOverdue } from '@/modules/activities/components/ActivityItem'
import { TaskCheckbox } from '@/modules/activities/components/TaskCheckbox'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { activitiesMessages } from '@/modules/activities/messages'
import { TASKS_PAGE_SIZE } from '@/modules/activities/services/activities.service'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { formatDateTime } from '@/modules/core/utils/format'
import { crmPath, useCurrentWorkspace } from '@/modules/workspaces'

function useTaskColumns(crmId: string): Column<Activity>[] {
  const t = useT(activitiesMessages)
  const { locale } = useLocale()

  return [
    {
      key: 'task',
      header: t('task'),
      cell: (task) => (
        <span className="flex items-start gap-3">
          <TaskCheckbox crmId={crmId} task={task} />
          <span className="flex min-w-0 flex-col">
            <span className={cn('font-semibold', task.completedAt && 'text-muted line-through')}>{task.title}</span>
            <Link
              to={`${crmPath(crmId)}/leads/${task.leadId}`}
              className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {task.leadName ?? '—'}
            </Link>
          </span>
        </span>
      ),
    },
    {
      key: 'due',
      header: t('dueAt'),
      cell: (task) => (
        <span className="flex flex-wrap items-center gap-2 whitespace-nowrap">
          {task.dueAt ? formatDateTime(task.dueAt, locale) : '—'}
          {isOverdue(task) && <Badge tone="danger">{t('overdue')}</Badge>}
        </span>
      ),
    },
    { key: 'author', header: t('columnAuthor'), cell: (task) => task.actorName ?? t('someone') },
  ]
}

export function MyTasksPage() {
  const t = useT(activitiesMessages)
  const crm = useCurrentWorkspace()
  const [statusParam] = useSearchParamState('status')
  const [pageParam] = useSearchParamState('page')
  const patchSearchParams = useSearchParamsPatch()
  const status = taskStatusSchema.catch('pending').parse(statusParam)
  const page = Math.max(1, Number(pageParam) || 1)
  const tasksQuery = useQuery(activitiesQueries.myTasks(crm.id, { status, page }))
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
              pageSize={TASKS_PAGE_SIZE}
              total={tasksQuery.data?.total ?? 0}
              onPageChange={(nextPage) => patchSearchParams({ page: String(nextPage) })}
            />
          </div>
        )}
      </div>
    </>
  )
}
