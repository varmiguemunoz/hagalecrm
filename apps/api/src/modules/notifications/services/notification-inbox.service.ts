import { Injectable } from '@nestjs/common'
import { NotificationInbox } from '@/core/notifications/notification-inbox'
import type { NotificationMessage } from '@/core/notifications/notification.types'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import type { NewNotification, NotificationType } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationInboxService extends NotificationInbox {
  constructor(private readonly notifications: NotificationRepository) {
    super()
  }

  async save(messages: NotificationMessage[], sourceId?: string) {
    const created = await this.notifications.createMany(messages.flatMap((message) => this.toNew(message, sourceId)))
    return created.flatMap((notification) => {
      const message = messages.find(({ recipient }) => recipient.userId === notification.userId)
      if (!message) return []
      const { id, whatsappSentAt } = notification
      return [{ ...message, notificationId: id, whatsappSentAt, idempotencyKey: `notification-${id}` }]
    })
  }

  markWhatsappSent(notificationId: string, sentAt: Date) {
    return this.notifications.markWhatsappSent(notificationId, sentAt)
  }

  private toNew({ recipient, inApp }: NotificationMessage, sourceId?: string): NewNotification[] {
    if (!inApp || !recipient.userId) return []
    const { crmId, type, params, link } = inApp
    return [{ userId: recipient.userId, crmId, type: type as NotificationType, params, link, sourceId }]
  }
}

export { NotificationInboxService }
