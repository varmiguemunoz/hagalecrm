import type { Notification } from '@hagalecrm/shared'
import type { Translate } from '@/modules/notifications/types/notifications.types'

export function describeNotification({ type, params }: Pick<Notification, 'type' | 'params'>, t: Translate) {
  const values = { leadName: params.leadName ?? '', title: params.title ?? '', actorName: params.actorName ?? '' }
  const hasActor = Boolean(params.actorName)

  switch (type) {
    case 'new_lead':
      return t('newLead', values)
    case 'lead_assigned':
      return t(hasActor ? 'leadAssigned' : 'leadAssignedNoActor', values)
    case 'task_assigned':
      return t(hasActor ? 'taskAssigned' : 'taskAssignedNoActor', values)
    case 'task_due':
      return t('taskDue', values)
  }
}
