import type { NotificationMessage } from '@/core/notifications/notification.types'

abstract class NotificationInbox {
  abstract save(messages: NotificationMessage[], sourceId?: string): Promise<NotificationMessage[]>
  abstract markWhatsappSent(notificationId: string, sentAt: Date): Promise<void>
}

export { NotificationInbox }
