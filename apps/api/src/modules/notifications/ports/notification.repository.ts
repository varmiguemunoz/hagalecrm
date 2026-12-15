import type { NewNotification, Notification } from '@/modules/notifications/domain/notification'

export const NOTIFICATION_REPOSITORY = Symbol('NotificationRepository')

export interface NotificationRepository {
  createMany(notifications: NewNotification[]): Promise<Notification[]>
  list(userId: string, page: NotificationPage): Promise<{ items: Notification[]; nextCursor: string | null }>
  unreadCount(userId: string): Promise<number>
  markRead(userId: string, notificationId: string): Promise<void>
  markAllRead(userId: string): Promise<void>
  findById(notificationId: string): Promise<Notification | null>
  markWhatsappSent(notificationId: string, sentAt: Date): Promise<void>
}

export interface NotificationPage {
  cursor?: string
  limit: number
}
