import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import type { NotificationPage } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationsService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  list(userId: string, page: NotificationPage) {
    return this.notifications.list(userId, page)
  }

  unreadCount(userId: string) {
    return this.notifications.unreadCount(userId)
  }

  markRead(userId: string, notificationId: string) {
    return this.unitOfWork.run(async () => {
      return this.notifications.markRead(userId, notificationId)
    })
  }

  markAllRead(userId: string) {
    return this.unitOfWork.run(async () => {
      return this.notifications.markAllRead(userId)
    })
  }
}

export { NotificationsService }
