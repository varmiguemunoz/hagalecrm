import { Inject, Injectable } from '@nestjs/common'
import type { NotificationParams, NotificationType } from '@/modules/notifications/domain/notification'
import { NOTIFICATION_REPOSITORY, type NotificationRepository } from '@/modules/notifications/ports/notification.repository'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'
import { NOTIFICATION_MAILER, type NotificationMailer } from '@/modules/notifications/ports/notification-mailer'

export interface NotifyCommand {
  crmId: string
  userIds: string[]
  exceptUserId?: string
  type: NotificationType
  params: NotificationParams
  link: string
  sourceId?: string
}

@Injectable()
export class NotifyUsers {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY) private readonly notifications: NotificationRepository,
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
    @Inject(NOTIFICATION_MAILER) private readonly mailer: NotificationMailer,
  ) {}

  async execute({ crmId, userIds, exceptUserId, type, params, link, sourceId }: NotifyCommand) {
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
