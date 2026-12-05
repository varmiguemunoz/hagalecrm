import type {
  NotificationPage,
  NotificationRepository,
  NotificationSettings,
  NotificationSettingsRepository,
} from '@/modules/notifications/domain/notification'
import type { NotificationDirectory } from '@/modules/notifications/domain/notification-ports'
import { DomainError } from '@/shared/domain/domain-error'

export class MyNotifications {
  constructor(private readonly notifications: NotificationRepository) {}

  list(userId: string, page: NotificationPage) {
    return this.notifications.list(userId, page)
  }

  unreadCount(userId: string) {
    return this.notifications.unreadCount(userId)
  }

  markRead(userId: string, notificationId: string) {
    return this.notifications.markRead(userId, notificationId)
  }

  markAllRead(userId: string) {
    return this.notifications.markAllRead(userId)
  }
}

export class ManageNotificationSettings {
  constructor(
    private readonly settings: NotificationSettingsRepository,
    private readonly directory: NotificationDirectory,
  ) {}

  get(crmId: string) {
    return this.settings.get(crmId)
  }

  async save(settings: NotificationSettings) {
    const members = new Set(await this.directory.crmMemberIds(settings.crmId))
    const chosen = [...(settings.newLeadRecipients ?? []), ...(settings.weeklyReportRecipients ?? [])]
    if (chosen.some((userId) => !members.has(userId))) {
      throw new DomainError('INVALID', 'Recipients must be users of this CRM', { reason: 'unknown_assignee' })
    }
    return this.settings.save(settings)
  }
}
