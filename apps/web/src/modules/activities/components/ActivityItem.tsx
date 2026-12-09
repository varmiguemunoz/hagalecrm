import type { Activity } from '@hagalecrm/shared'
import { TaskCheckbox } from '@/modules/activities/components/TaskCheckbox'
import { describeEvent } from '@/modules/activities/lib/describe-event'
import { activitiesMessages } from '@/modules/activities/messages'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { formatDateTime } from '@/modules/core/lib/format'
import { TaskMeta } from '@/modules/activities/components/TaskMeta'

interface ActivityItemProps {
  crmId: string
  activity: Activity
  nameOf: (userId: string) => string
  showLead?: boolean
}

export function ActivityItem({ crmId, activity, nameOf, showLead = false }: ActivityItemProps) {
  const t = useT(activitiesMessages)
  const { locale } = useLocale()
  const isEvent = activity.type === 'event'
  const isTask = activity.type === 'task'
  const isDraft = activity.id.startsWith('draft-')
  const actor = activity.actorName ?? (activity.actorId === 'system' ? t('system') : t('someone'))

  return (
    <li className={cn('relative flex gap-3 pb-6 last:pb-0', isDraft && 'opacity-60')}>
      <span aria-hidden className="absolute top-6 bottom-0 left-2.5 w-px bg-line" />
      <span className="relative z-10 flex size-5 shrink-0 items-center justify-center">
        {isTask ? (
          <TaskCheckbox crmId={crmId} task={activity} />
        ) : (
          <span className={cn('size-2.5 rounded-full', isEvent ? 'border border-line-strong bg-paper' : 'bg-accent')} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold">{actor}</span>
          {!isEvent && <span className="label-text text-muted">{t(activity.type)}</span>}
          {showLead && activity.leadName && <span className="text-muted">· {activity.leadName}</span>}
          <time dateTime={activity.createdAt} className="text-muted">
            {formatDateTime(activity.createdAt, locale)}
          </time>
        </p>
        {isEvent ? (
          <p className="mt-0.5 text-muted">{describeEvent(activity, t, nameOf)}</p>
        ) : (
          <>
            {activity.title && (
              <p className={cn('mt-0.5 font-semibold', activity.completedAt && 'text-muted line-through')}>{activity.title}</p>
            )}
            {activity.body && <p className="mt-0.5 whitespace-pre-line break-words">{activity.body}</p>}
          </>
        )}
        {isTask && <TaskMeta task={activity} />}
      </div>
    </li>
  )
}
