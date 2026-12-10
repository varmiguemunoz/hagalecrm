import type { Activity, CrmPerson } from '@hagalecrm/shared'
import { useState } from 'react'
import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { TaskDialog } from '@/modules/activities/components/TaskDialog'
import { useDeleteActivity } from '@/modules/activities/hooks/activities.mutations'
import { activitiesMessages } from '@/modules/activities/messages'
import { ActionMenu } from '@/modules/core/components/ActionMenu'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { useT } from '@/modules/core/lib/i18n'

interface ActivityActionsProps {
  crmId: string
  activity: Activity
  people: CrmPerson[]
  onEditText?: () => void
}

export function ActivityActions({ crmId, activity, people, onEditText }: ActivityActionsProps) {
  const t = useT(activitiesMessages)
  const deleteActivity = useDeleteActivity(crmId)
  const [isEditingTask, setIsEditingTask] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const isTask = activity.type === 'task'

  const edit = () => (isTask ? setIsEditingTask(true) : onEditText?.())

  const confirmDelete = () => {
    setIsDeleting(false)
    deleteActivity.mutate(activity)
  }

  const items = [
    { label: t('edit'), icon: <LuPencil aria-hidden className="size-4" />, onSelect: edit },
    { label: t('delete'), icon: <LuTrash2 aria-hidden className="size-4" />, tone: 'danger' as const, onSelect: () => setIsDeleting(true) },
  ]

  return (
    <>
      <ActionMenu label={t('activityActions', { type: t(activity.type).toLowerCase() })} items={items} />
      {isTask && (
        <TaskDialog crmId={crmId} people={people} isOpen={isEditingTask} task={activity} onClose={() => setIsEditingTask(false)} />
      )}
      <ConfirmDialog
        isOpen={isDeleting}
        title={isTask ? t('deleteTaskTitle') : t('deleteActivityTitle')}
        body={isTask ? t('deleteTaskBody') : t('deleteActivityBody')}
        confirmLabel={t('delete')}
        tone="danger"
        onConfirm={confirmDelete}
        onClose={() => setIsDeleting(false)}
      />
    </>
  )
}
