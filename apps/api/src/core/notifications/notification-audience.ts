import type { NotificationEvent, NotificationMessage } from '@/core/notifications/notification.types'

abstract class NotificationAudience {
  abstract messagesFor(event: NotificationEvent, payload: unknown, sourceId?: string): Promise<NotificationMessage[]>
}

export { NotificationAudience }
