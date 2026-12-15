import { Inject, Injectable } from '@nestjs/common'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import {
  NOTIFICATION_REPOSITORY,
  type NotificationPage,
  type NotificationRepository,
} from '@/modules/notifications/ports/notification.repository'

@Injectable()
export class MyNotifications {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY) private readonly notifications: NotificationRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
