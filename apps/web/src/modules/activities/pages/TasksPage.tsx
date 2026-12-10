import { ALL_TASKS, MY_TASKS, type TaskStatus, taskStatusSchema } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuCircleCheck, LuListChecks, LuPlus, LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { TaskAssigneeFilter } from '@/modules/activities/components/TaskAssigneeFilter'
import { TaskDialog } from '@/modules/activities/components/TaskDialog'
import { TaskStatusTabs } from '@/modules/activities/components/TaskStatusTabs'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { useTaskColumns } from '@/modules/activities/hooks/useTaskColumns'
import { activitiesMessages } from '@/modules/activities/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Button } from '@/modules/core/design-system/Button'
import { usePageParams } from '@/modules/core/hooks/usePageParams'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { crmPeopleQuery, useCurrentWorkspace, usePermission } from '@/modules/workspaces'

export function TasksPage() {
  const t = useT(activitiesMessages)
  const crm = useCurrentWorkspace()
  const canSeeAll = usePermission('crm:tasks:read_all')
  const [statusParam] = useSearchParamState('status')
  const [assigneeParam] = useSearchParamState('assignee')
  const patchSearchParams = useSearchParamsPatch()
  const [isCreating, setIsCreating] = useState(false)
  const status = taskStatusSchema.catch('pending').parse(statusParam)
  const assignee = canSeeAll ? assigneeParam || ALL_TASKS : MY_TASKS
  const isMine = assignee === MY_TASKS
  const { page, pageSize, setPage, setPageSize } = usePageParams()
  const people = useQuery(crmPeopleQuery(crm.id)).data ?? []
  const tasksQuery = useQuery(activitiesQueries.tasks(crm.id, { status, assignee, page, pageSize }))
  const columns = useTaskColumns(crm.id, { people, showAssignee: canSeeAll })
  const isPending = status === 'pending'

  const changeStatus = (option: TaskStatus) => patchSearchParams({ status: option === 'pending' ? '' : option, page: '' })
  const changeAssignee = (value: string) => patchSearchParams({ assignee: value, page: '' })

  const emptyState = isPending ? (
    <StateMessage
      icon={<LuListChecks aria-hidden className="size-5" />}
      title={isMine ? t('noPendingTitle') : t('noTeamPendingTitle')}
      body={isMine ? t('noPendingBody') : t('noTeamPendingBody')}
    />
  ) : (
    <StateMessage
      icon={<LuCircleCheck aria-hidden className="size-5" />}
      title={isMine ? t('noCompletedTitle') : t('noTeamCompletedTitle')}
      body={t('noCompletedBody')}
    />
  )

  const newTaskButton = (
    <Button icon={<LuPlus aria-hidden />} onClick={() => setIsCreating(true)}>
      {t('newTask')}
    </Button>
  )

  return (
    <>
      <PageHeader
        title={canSeeAll ? t('teamTasksTitle') : t('tasksTitle')}
        description={canSeeAll ? t('teamTasksDescription') : t('tasksDescription')}
        actions={newTaskButton}
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TaskStatusTabs status={status} onChange={changeStatus} />
          {canSeeAll && <TaskAssigneeFilter value={assigneeParam} people={people} onChange={changeAssignee} />}
        </div>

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
              caption={canSeeAll ? t('teamTasksCaption') : t('tasksCaption')}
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

      <TaskDialog crmId={crm.id} people={people} isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </>
  )
}
