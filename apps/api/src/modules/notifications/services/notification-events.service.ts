import { Injectable } from '@nestjs/common'
import { EventOutbox } from '@/core/events/event-outbox'
import { NEW_LEAD_WHATSAPP_EVENT } from '@/modules/notifications/events/notification.events'
import { leadLink, tasksLink } from '@/modules/notifications/helpers/notification-link.helper'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { NotificationDeliveryService } from '@/modules/notifications/services/notification-delivery.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { LeadEvent, Notification, TaskEvent } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationEventsService {
  constructor(
    private readonly delivery: NotificationDeliveryService,
    private readonly settings: NotificationSettingsRepository,
    private readonly directory: NotificationDirectoryService,
    private readonly outbox: EventOutbox,
  ) {}

  async newLead({ crmId, leadId, leadName, actorId }: LeadEvent, sourceId?: string) {
    const { newLeadRecipients } = await this.settings.get(crmId)
    const userIds = newLeadRecipients ?? (await this.directory.defaultRecipientIds(crmId))
    const notifications = await this.delivery.notify({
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
      await this.outbox.add(NEW_LEAD_WHATSAPP_EVENT, { crmId, leadId, notificationId: notification.id, phone })
    }
  }

  async leadAssigned({ crmId, leadId, leadName, actorId }: LeadEvent, ownerId: string, sourceId?: string) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { leadName, actorName }
    await this.delivery.notify({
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
    await this.delivery.notify({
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
    await this.delivery.notify({ crmId, userIds: [assigneeId], type: 'task_due', params, link: tasksLink(crmId) })
  }
}

export { NotificationEventsService }
