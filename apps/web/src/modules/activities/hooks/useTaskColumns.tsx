import type { Activity } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ActivityActions } from '@/modules/activities/components/ActivityActions'
import { TaskCheckbox } from '@/modules/activities/components/TaskCheckbox'
import { isOverdue } from '@/modules/activities/lib/task-due'
import { activitiesMessages } from '@/modules/activities/messages'
import { authQueries } from '@/modules/auth'
import { Badge } from '@/modules/core/design-system/Badge'
import { cn } from '@/modules/core/lib/cn'
import { formatDateTime } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import type { Column } from '@/modules/core/types/table.types'
import type { TaskColumnsOptions } from '@/modules/activities/types/activities.types'
import { crmPath } from '@/modules/workspaces'

export function useTaskColumns(crmId: string, { people, showAssignee }: TaskColumnsOptions): Column<Activity>[] {
  const t = useT(activitiesMessages)
  const { locale } = useLocale()
  const currentUserId = useQuery(authQueries.me()).data?.user.id ?? null

  const task: Column<Activity> = {
    key: 'task',
    header: t('task'),
    cell: (item) => (
      <span className="flex items-start gap-3">
        <TaskCheckbox crmId={crmId} task={item} />
        <span className="flex min-w-0 flex-col">
          <span className={cn('font-semibold', item.completedAt && 'text-muted line-through')}>{item.title}</span>
          <Link
            to={`${crmPath(crmId)}/leads/${item.leadId}`}
            className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            {item.leadName ?? '—'}
          </Link>
        </span>
      </span>
    ),
  }
  const due: Column<Activity> = {
    key: 'due',
    header: t('dueAt'),
    cell: (item) => (
      <span className="flex flex-wrap items-center gap-2 whitespace-nowrap">
        {item.dueAt ? formatDateTime(item.dueAt, locale) : '—'}
        {isOverdue(item) && <Badge tone="danger">{t('overdue')}</Badge>}
      </span>
    ),
  }
  const assignee: Column<Activity> = { key: 'assignee', header: t('columnAssignee'), cell: (item) => item.assigneeName ?? t('unassigned') }
  const author: Column<Activity> = { key: 'author', header: t('columnAuthor'), cell: (item) => item.actorName ?? t('someone') }
  const actions: Column<Activity> = {
    key: 'actions',
    header: <span className="sr-only">{t('columnActions')}</span>,
    align: 'end',
    cell: (item) => item.actorId === currentUserId && <ActivityActions crmId={crmId} activity={item} people={people} />,
  }

  return showAssignee ? [task, due, assignee, author, actions] : [task, due, author, actions]
}
