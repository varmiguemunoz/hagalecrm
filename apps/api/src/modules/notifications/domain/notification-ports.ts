import type { Notification } from './notification'

export interface Recipient {
  userId: string
  email: string | null
  name: string | null
}

export const NOTIFICATION_DIRECTORY = Symbol('NotificationDirectory')

export interface NotificationDirectory {
  crmName(crmId: string): Promise<string>
  defaultRecipientIds(crmId: string): Promise<string[]>
  crmMemberIds(crmId: string): Promise<string[]>
  recipients(userIds: string[]): Promise<Recipient[]>
  userName(userId: string): Promise<string | null>
  activeCrmIds(): Promise<string[]>
}

export const NOTIFICATION_MAILER = Symbol('NotificationMailer')

export interface NotificationMailer {
  send(notification: Notification, recipient: Recipient): Promise<void>
}
