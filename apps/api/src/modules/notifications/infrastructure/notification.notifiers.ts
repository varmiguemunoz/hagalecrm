import type { TaskNotice, TaskNotifier } from '@/modules/activities/domain/task-notifier'
import type { LeadNotice, LeadNotifier } from '@/modules/leads/domain/lead-notifier'
import type { NotificationEvents } from '@/modules/notifications/application/notification-events'
import type { OutboxHandlers } from '@/shared/application/outbox-processor'
import type { EventOutbox } from '@/shared/domain/event-outbox'

export const NOTIFICATION_EVENT_TYPES = {
  leadCreated: 'lead.created',
  leadOwnerChanged: 'lead.owner_changed',
  taskAssigned: 'task.assigned',
} as const

interface OwnerChange extends LeadNotice {
  ownerId: string
}

export class OutboxLeadNotifier implements LeadNotifier {
  constructor(private readonly outbox: EventOutbox) {}

  leadCreated(notice: LeadNotice) {
    return this.outbox.add(NOTIFICATION_EVENT_TYPES.leadCreated, notice)
  }

  ownerChanged(notice: LeadNotice, ownerId: string) {
    return this.outbox.add(NOTIFICATION_EVENT_TYPES.leadOwnerChanged, { ...notice, ownerId })
  }
}

export class OutboxTaskNotifier implements TaskNotifier {
  constructor(private readonly outbox: EventOutbox) {}

  taskAssigned(notice: TaskNotice) {
    return this.outbox.add(NOTIFICATION_EVENT_TYPES.taskAssigned, notice)
  }
}

export function handleNotificationEvents(handlers: OutboxHandlers, events: NotificationEvents) {
  handlers.on<LeadNotice>(NOTIFICATION_EVENT_TYPES.leadCreated, (notice, eventId) => events.newLead(notice, eventId))
  handlers.on<OwnerChange>(NOTIFICATION_EVENT_TYPES.leadOwnerChanged, ({ ownerId, ...notice }, eventId) =>
    events.leadAssigned(notice, ownerId, eventId),
  )
  handlers.on<TaskNotice>(NOTIFICATION_EVENT_TYPES.taskAssigned, (notice, eventId) => events.taskAssigned(notice, eventId))
}
