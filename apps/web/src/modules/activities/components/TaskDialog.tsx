import type { Activity, CrmPerson } from '@hagalecrm/shared'
import { TaskForm } from '@/modules/activities/components/TaskForm'
import { activitiesMessages } from '@/modules/activities/messages'
import { Modal } from '@/modules/core/components/Modal'
import { useT } from '@/modules/core/lib/i18n'

interface TaskDialogProps {
  crmId: string
  people: CrmPerson[]
  isOpen: boolean
  task?: Activity
  onClose: () => void
}

export function TaskDialog({ crmId, people, isOpen, task, onClose }: TaskDialogProps) {
  const t = useT(activitiesMessages)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? t('editTask') : t('newTask')} size="wide">
      {isOpen && <TaskForm crmId={crmId} people={people} task={task} onDone={onClose} />}
    </Modal>
  )
}
