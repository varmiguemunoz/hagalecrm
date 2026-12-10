import type { Activity } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useToggleTask } from '@/modules/activities/hooks/activities.mutations'
import { activitiesMessages } from '@/modules/activities/messages'
import { authQueries } from '@/modules/auth'
import { useT } from '@/modules/core/lib/i18n'

export function TaskCheckbox({ crmId, task }: { crmId: string; task: Activity }) {
  const t = useT(activitiesMessages)
  const toggleTask = useToggleTask(crmId)
  const currentUserId = useQuery(authQueries.me()).data?.user.id
  const isDone = task.completedAt !== null
  const title = task.title ?? ''
  const isDraft = task.id.startsWith('draft-')
  const canToggle = task.actorId === currentUserId || task.assigneeId === currentUserId

  return (
    <input
      type="checkbox"
      checked={isDone}
      disabled={isDraft || !canToggle}
      title={canToggle ? undefined : t('onlyAuthorOrAssignee')}
      aria-label={isDone ? t('reopenTask', { title }) : t('completeTask', { title })}
      onChange={(event) => toggleTask.mutate({ task, completed: event.target.checked })}
      className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-60"
    />
  )
}
