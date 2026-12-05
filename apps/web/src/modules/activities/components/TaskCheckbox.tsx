import type { Activity } from '@hagalecrm/shared'
import { useToggleTask } from '@/modules/activities/hooks/activities.mutations'
import { activitiesMessages } from '@/modules/activities/messages'
import { useT } from '@/modules/core/lib/i18n'

export function TaskCheckbox({ crmId, task }: { crmId: string; task: Activity }) {
  const t = useT(activitiesMessages)
  const toggleTask = useToggleTask(crmId)
  const isDone = task.completedAt !== null
  const title = task.title ?? ''
  const isDraft = task.id.startsWith('draft-')

  return (
    <input
      type="checkbox"
      checked={isDone}
      disabled={isDraft}
      aria-label={isDone ? t('reopenTask', { title }) : t('completeTask', { title })}
      onChange={(event) => toggleTask.mutate({ task, completed: event.target.checked })}
      className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent"
    />
  )
}
