import type { Notification } from '@/modules/notifications/domain/notification'
import type { Recipient } from '@/modules/notifications/domain/recipient'

export const NOTIFICATION_MAILER = Symbol('NotificationMailer')

export interface NotificationMailer {
  send(notification: Notification, recipient: Recipient): Promise<void>
}
