import type { WorkspaceMember } from '@/modules/workspaces'
import { fakeObjectId } from '@test/support/fake-object-id'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { NewNotification, Notification, NotificationSettings } from '@/modules/notifications/types/notification.types'

function sameNotice(item: Notification & { sourceId?: string }, notification: NewNotification) {
  return item.userId === notification.userId && item.sourceId === notification.sourceId && item.type === notification.type
}

export class InMemoryNotificationRepository extends NotificationRepository {
  items: Notification[] = []

  constructor() {
    super(null as never)
  }

  override async createMany(notifications: NewNotification[]) {
    const fresh = notifications.filter((notification) => !this.alreadyCreated(notification))
    const created = fresh.map((notification) => ({
      ...notification,
      id: fakeObjectId(),
      readAt: null,
      whatsappSentAt: null,
      createdAt: new Date(),
    }))
    this.items.push(...created)
    return notifications.flatMap((notification) => this.items.filter((item) => sameNotice(item, notification)))
  }

  private alreadyCreated(notification: NewNotification) {
    return notification.sourceId !== undefined && this.items.some((item) => sameNotice(item, notification))
  }

  override async list(userId: string) {
    return { items: this.items.filter((item) => item.userId === userId), nextCursor: null }
  }

  override async unreadCount(userId: string) {
    return this.items.filter((item) => item.userId === userId && item.readAt === null).length
  }

  override async markRead() {}

  override async markAllRead() {}

  override async findById(notificationId: string) {
    return this.items.find((item) => item.id === notificationId) ?? null
  }

  override async markWhatsappSent(notificationId: string, sentAt: Date) {
    this.items = this.items.map((item) => (item.id === notificationId ? { ...item, whatsappSentAt: sentAt } : item))
  }
}

export class InMemoryNotificationSettings extends NotificationSettingsRepository {
  private readonly settings = new Map<string, NotificationSettings>()

  constructor() {
    super(null as never)
  }

  override async get(crmId: string) {
    return this.settings.get(crmId) ?? { crmId, newLeadRecipients: null, weeklyReportRecipients: null }
  }

  override async save(settings: NotificationSettings) {
    this.settings.set(settings.crmId, settings)
    return settings
  }
}

export class FakeNotificationDirectory extends NotificationDirectoryService {
  constructor(
    private readonly crmId: string,
    private readonly roles: Record<string, 'admin' | 'seller' | 'agency_admin'>,
  ) {
    super(null as never, null as never, null as never, null as never)
  }

  readonly deletedLeadIds = new Set<string>()

  override async leadExists(_crmId: string, leadId: string) {
    return !this.deletedLeadIds.has(leadId)
  }

  override async crmName() {
    return 'Clínica'
  }

  override async defaultRecipientIds() {
    return Object.keys(this.roles).filter((userId) => this.roles[userId] === 'admin')
  }

  override async crmMembers() {
    return Object.entries(this.roles).map(([userId, role]): WorkspaceMember => {
      const source = role === 'agency_admin' ? 'agency' : 'direct'
      return { userId, organizationId: this.crmId, role, joinedAt: new Date(0), source }
    })
  }

  override async crmMemberIds() {
    return Object.keys(this.roles)
  }

  override async recipients(userIds: string[]) {
    return userIds.map((userId) => ({ userId, email: `${userId}@example.com`, phone: null, name: userId }))
  }

  override async userName(userId: string) {
    return userId
  }

  override async activeCrmIds() {
    return [this.crmId]
  }
}
