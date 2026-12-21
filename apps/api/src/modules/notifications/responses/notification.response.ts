import type { Notification as NotificationResponse } from '@hagalecrm/shared'
import type { Notification } from '@/modules/notifications/types/notification.types'

function toNotificationResponse(notification: Notification): NotificationResponse {
  return {
    id: notification.id,
    crmId: notification.crmId,
    type: notification.type,
    params: notification.params,
    link: notification.link,
    readAt: notification.readAt?.toISOString() ?? null,
    createdAt: notification.createdAt.toISOString(),
  }
}

export { toNotificationResponse }
