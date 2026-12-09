import type { Activity } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { TaskCheckbox } from '@/modules/activities/components/TaskCheckbox'
import { activitiesMessages } from '@/modules/activities/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { formatDateTime } from '@/modules/core/lib/format'
import { crmPath } from '@/modules/workspaces'
import type { Column } from '@/modules/core/types/table.types'
import { isOverdue } from '@/modules/activities/lib/task-due'

export function useTaskColumns(crmId: string): Column<Activity>[] {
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
