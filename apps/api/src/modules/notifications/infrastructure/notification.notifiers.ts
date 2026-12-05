import { Logger } from '@nestjs/common'
import type { TaskNotice, TaskNotifier } from '@/modules/activities/domain/task-notifier'
import type { LeadNotice, LeadNotifier } from '@/modules/leads/domain/lead-notifier'
import type { NotificationEvents } from '@/modules/notifications/application/notification-events'

const logger = new Logger('Notifications')

async function safely(task: () => Promise<void>) {
  try {
    await task()
  } catch (error) {
    logger.error('Could not send a notification', error instanceof Error ? error.stack : String(error))
  }
}

export class EventsLeadNotifier implements LeadNotifier {
  constructor(private readonly events: NotificationEvents) {}

  leadCreated(notice: LeadNotice) {
    return safely(() => this.events.newLead(notice))
  }

  ownerChanged(notice: LeadNotice, ownerId: string) {
    return safely(() => this.events.leadAssigned(notice, ownerId))
  }
}

export class EventsTaskNotifier implements TaskNotifier {
  constructor(private readonly events: NotificationEvents) {}

  taskAssigned(notice: TaskNotice) {
    return safely(() => this.events.taskAssigned(notice))
  }
}
