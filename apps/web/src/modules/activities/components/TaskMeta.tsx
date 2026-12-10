import type { Activity } from '@hagalecrm/shared'
import { activitiesMessages } from '@/modules/activities/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatDateTime } from '@/modules/core/lib/format'
import { isOverdue } from '@/modules/activities/lib/task-due'

export function TaskMeta({ task }: { task: Activity }) {
  const t = useT(activitiesMessages)
  const { locale } = useLocale()
  if (!task.dueAt) return null

  const due = t('dueOn', { date: formatDateTime(task.dueAt, locale) })
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      {isOverdue(task) ? <Badge tone="danger">{t('overdue')}</Badge> : null}
      <span>{task.completedAt ? t('completedOn', { date: formatDateTime(task.completedAt, locale) }) : due}</span>
      <span>{t('assignedTo', { name: task.assigneeName ?? t('unassigned') })}</span>
    </p>
  )
}
