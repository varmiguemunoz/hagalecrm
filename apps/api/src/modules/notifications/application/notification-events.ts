import { Inject, Injectable } from '@nestjs/common'
import { leadLink, type Notification, tasksLink } from '@/modules/notifications/domain/notification'
import { NotifyUsers } from '@/modules/notifications/application/notify-users'
import {
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationSettingsRepository,
} from '@/modules/notifications/ports/notification-settings.repository'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'
import { NEW_LEAD_WHATSAPP_QUEUE, type NewLeadWhatsappQueue } from '@/modules/notifications/ports/new-lead-whatsapp-queue'

export interface LeadEvent {
  crmId: string
  leadId: string
  leadName: string
  actorId: string
}

export interface TaskEvent {
  crmId: string
  leadId: string
  title: string
  assigneeId: string
  actorId: string
}

@Injectable()
export class NotificationEvents {
  constructor(
    private readonly notifyUsers: NotifyUsers,
    @Inject(NOTIFICATION_SETTINGS_REPOSITORY) private readonly settings: NotificationSettingsRepository,
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
    @Inject(NEW_LEAD_WHATSAPP_QUEUE) private readonly whatsappQueue: NewLeadWhatsappQueue,
  ) {}

  async newLead({ crmId, leadId, leadName, actorId }: LeadEvent, sourceId?: string) {
    const { newLeadRecipients } = await this.settings.get(crmId)
    const userIds = newLeadRecipients ?? (await this.directory.defaultRecipientIds(crmId))
    const notifications = await this.notifyUsers.execute({
      crmId,
      userIds,
      exceptUserId: actorId,
      type: 'new_lead',
      params: { leadName },
      link: leadLink(crmId, leadId),
      sourceId,
    })
    await this.queueWhatsapps(crmId, leadId, notifications)
  }

  private async queueWhatsapps(crmId: string, leadId: string, notifications: Notification[]) {
    const recipients = await this.directory.recipients(notifications.map((notification) => notification.userId))
    const phoneOf = new Map(recipients.map((recipient) => [recipient.userId, recipient.phone]))

    for (const notification of notifications) {
      const phone = phoneOf.get(notification.userId)
      if (!phone || notification.whatsappSentAt) continue
      await this.whatsappQueue.add({ crmId, leadId, notificationId: notification.id, phone })
    }
  }

  async leadAssigned({ crmId, leadId, leadName, actorId }: LeadEvent, ownerId: string, sourceId?: string) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { leadName, actorName }
    await this.notifyUsers.execute({
      crmId,
      userIds: [ownerId],
      exceptUserId: actorId,
      type: 'lead_assigned',
      params,
      link: leadLink(crmId, leadId),
      sourceId,
    })
  }

  async taskAssigned({ crmId, leadId, title, assigneeId, actorId }: TaskEvent, sourceId?: string) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { title, actorName }
    await this.notifyUsers.execute({
      crmId,
      userIds: [assigneeId],
      exceptUserId: actorId,
      type: 'task_assigned',
      params,
      link: leadLink(crmId, leadId),
      sourceId,
    })
  }

  async taskDue({ crmId, title, assigneeId }: Omit<TaskEvent, 'actorId' | 'leadId'>, dueAt: Date) {
    const params = { title, dueAt: dueAt.toISOString() }
    await this.notifyUsers.execute({ crmId, userIds: [assigneeId], type: 'task_due', params, link: tasksLink(crmId) })
  }
}
