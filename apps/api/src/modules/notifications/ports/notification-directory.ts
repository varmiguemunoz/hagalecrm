import type { Recipient } from '@/modules/notifications/domain/recipient'

export const NOTIFICATION_DIRECTORY = Symbol('NotificationDirectory')

export interface NotificationDirectory {
  crmName(crmId: string): Promise<string>
  defaultRecipientIds(crmId: string): Promise<string[]>
  crmMemberIds(crmId: string): Promise<string[]>
  recipients(userIds: string[]): Promise<Recipient[]>
  userName(userId: string): Promise<string | null>
  activeCrmIds(): Promise<string[]>
}
