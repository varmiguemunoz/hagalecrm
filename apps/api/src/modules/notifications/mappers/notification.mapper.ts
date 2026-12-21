import type { NewNotification, Notification } from '@/modules/notifications/types/notification.types'
import { toObjectId } from '@/core/database/object-id'
import type { NotificationDocument } from '@/modules/notifications/schemas/notification.schema'

function paramsOf(params: NotificationDocument['params']) {
  return params instanceof Map ? Object.fromEntries(params) : { ...params }
}

function toNotification(document: NotificationDocument): Notification {
  return {
    id: document._id.toString(),
    userId: document.userId,
    crmId: document.crmId.toString(),
    type: document.type,
    params: paramsOf(document.params ?? {}),
    link: document.link,
    readAt: document.readAt ?? null,
    whatsappSentAt: document.whatsappSentAt ?? null,
    createdAt: document.createdAt,
  }
}

function toNotificationDocument(notification: NewNotification) {
  return { ...notification, crmId: toObjectId(notification.crmId) }
}

export { toNotification, toNotificationDocument }
