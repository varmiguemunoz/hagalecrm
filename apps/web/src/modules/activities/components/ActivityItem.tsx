import type { Activity, CrmPerson } from '@hagalecrm/shared'
import { useState } from 'react'
import { ActivityActions } from '@/modules/activities/components/ActivityActions'
import { ActivityTextEditor } from '@/modules/activities/components/ActivityTextEditor'
import { TaskCheckbox } from '@/modules/activities/components/TaskCheckbox'
import { TaskMeta } from '@/modules/activities/components/TaskMeta'
import { wasEdited } from '@/modules/activities/lib/activity-draft'
import { describeEvent } from '@/modules/activities/lib/describe-event'
import { ACTIVITY_TONES } from '@/modules/activities/lib/activity-tone'
import { activitiesMessages } from '@/modules/activities/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { cn } from '@/modules/core/lib/cn'
import { formatDateTime } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'

interface ActivityItemProps {
  crmId: string
  activity: Activity
  people: CrmPerson[]
  currentUserId: string | null
  nameOf: (userId: string) => string
  showLead?: boolean
}

export function ActivityItem({ crmId, activity, people, currentUserId, nameOf, showLead = false }: ActivityItemProps) {
  const t = useT(activitiesMessages)
  const { locale } = useLocale()
  const [isEditing, setIsEditing] = useState(false)
  const isEvent = activity.type === 'event'
  const isTask = activity.type === 'task'
  const isDraft = activity.id.startsWith('draft-')
  const isMine = !isEvent && !isDraft && activity.actorId === currentUserId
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
        <div className="flex items-start gap-2">
          <p className="flex flex-1 flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold">{actor}</span>
            {activity.type !== 'event' && <Badge tone={ACTIVITY_TONES[activity.type]}>{t(activity.type)}</Badge>}
            {showLead && activity.leadName && <span className="text-muted">· {activity.leadName}</span>}
            <time dateTime={activity.createdAt} className="text-muted">
              {formatDateTime(activity.createdAt, locale)}
            </time>
            {wasEdited(activity) && <span className="text-muted">· {t('edited')}</span>}
          </p>
          {isMine && !isEditing && (
            <ActivityActions crmId={crmId} activity={activity} people={people} onEditText={() => setIsEditing(true)} />
          )}
        </div>
        {isEvent && <p className="mt-0.5 wrap-anywhere text-muted">{describeEvent(activity, t, nameOf)}</p>}
        {!isEvent && activity.title && (
          <p className={cn('mt-0.5 font-semibold wrap-anywhere', activity.completedAt && 'text-muted line-through')}>{activity.title}</p>
        )}
        {isEditing ? (
          <ActivityTextEditor crmId={crmId} activity={activity} onDone={() => setIsEditing(false)} />
        ) : (
          !isEvent && activity.body && <p className="mt-0.5 whitespace-pre-line wrap-anywhere">{activity.body}</p>
        )}
        {isTask && <TaskMeta task={activity} />}
      </div>
    </li>
  )
}
