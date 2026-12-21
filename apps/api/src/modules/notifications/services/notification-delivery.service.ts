import { Injectable } from '@nestjs/common'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import { NotificationMailerService } from '@/modules/notifications/services/notification-mailer.service'
import type { NotifyCommand } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationDeliveryService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly directory: NotificationDirectoryService,
    private readonly mailer: NotificationMailerService,
  ) {}

  async notify({ crmId, userIds, exceptUserId, type, params, link, sourceId }: NotifyCommand) {
    const memberIds = new Set(await this.directory.crmMemberIds(crmId))
    const targets = [...new Set(userIds)].filter((userId) => userId !== exceptUserId && memberIds.has(userId))
    if (targets.length === 0) return []

    const crmName = await this.directory.crmName(crmId)
    const created = await this.notifications.createMany(
      targets.map((userId) => ({ userId, crmId, type, params: { ...params, crmName }, link, sourceId })),
    )
    const recipients = new Map((await this.directory.recipients(targets)).map((recipient) => [recipient.userId, recipient]))

    await Promise.allSettled(
      created.map((notification) => {
        const recipient = recipients.get(notification.userId)
        return recipient?.email ? this.mailer.send(notification, recipient) : Promise.resolve()
      }),
    )
    return created
  }
}

export { NotificationDeliveryService }
