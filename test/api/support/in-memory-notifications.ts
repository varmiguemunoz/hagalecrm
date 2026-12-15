import type { NewNotification, Notification, NotificationSettings } from '@/modules/notifications/domain/notification'
import { fakeObjectId } from '@test/support/fake-object-id'
import type { NotificationRepository } from '@/modules/notifications/ports/notification.repository'
import type { NotificationSettingsRepository } from '@/modules/notifications/ports/notification-settings.repository'
import type { Recipient } from '@/modules/notifications/domain/recipient'
import type { NotificationDirectory } from '@/modules/notifications/ports/notification-directory'
import type { NotificationMailer } from '@/modules/notifications/ports/notification-mailer'
import type { WeeklyReport } from '@/modules/notifications/domain/weekly-report'
import type { ReportMailer } from '@/modules/notifications/ports/report-mailer'
import type { NewLeadWhatsapp, NewLeadWhatsappQueue } from '@/modules/notifications/ports/new-lead-whatsapp-queue'

function sameNotice(item: Notification & { sourceId?: string }, notification: NewNotification) {
  return item.userId === notification.userId && item.sourceId === notification.sourceId && item.type === notification.type
}

export class InMemoryNotificationRepository implements NotificationRepository {
  items: Notification[] = []

  async createMany(notifications: NewNotification[]) {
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

  async list(userId: string) {
    return { items: this.items.filter((item) => item.userId === userId), nextCursor: null }
  }

  async unreadCount(userId: string) {
    return this.items.filter((item) => item.userId === userId && item.readAt === null).length
  }

  async markRead() {}

  async markAllRead() {}

  async findById(notificationId: string) {
    return this.items.find((item) => item.id === notificationId) ?? null
  }

  async markWhatsappSent(notificationId: string, sentAt: Date) {
    this.items = this.items.map((item) => (item.id === notificationId ? { ...item, whatsappSentAt: sentAt } : item))
  }
}

export class InMemoryNotificationSettings implements NotificationSettingsRepository {
  private readonly settings = new Map<string, NotificationSettings>()

  async get(crmId: string) {
    return this.settings.get(crmId) ?? { crmId, newLeadRecipients: null, weeklyReportRecipients: null }
  }

  async save(settings: NotificationSettings) {
    this.settings.set(settings.crmId, settings)
    return settings
  }
}

export class FakeNotificationDirectory implements NotificationDirectory {
  constructor(
    private readonly crmId: string,
    private readonly roles: Record<string, 'admin' | 'seller'>,
  ) {}

  async crmName() {
    return 'Clínica'
  }

  async defaultRecipientIds() {
    return Object.keys(this.roles).filter((userId) => this.roles[userId] === 'admin')
  }

  async crmMemberIds() {
    return Object.keys(this.roles)
  }

  async recipients(userIds: string[]) {
    return userIds.map((userId) => ({ userId, email: `${userId}@example.com`, phone: null, name: userId }))
  }

  async userName(userId: string) {
    return userId
  }

  async activeCrmIds() {
    return [this.crmId]
  }
}

export class RecordingNotificationMailer implements NotificationMailer {
  readonly sent: { to: string | null; notification: Notification }[] = []

  async send(notification: Notification, recipient: Recipient) {
    this.sent.push({ to: recipient.email, notification })
  }
}

export class RecordingWhatsappQueue implements NewLeadWhatsappQueue {
  readonly queued: NewLeadWhatsapp[] = []

  async add(whatsapp: NewLeadWhatsapp) {
    this.queued.push(whatsapp)
  }
}

export class RecordingReportMailer implements ReportMailer {
  readonly reports: { to: string | null; report: WeeklyReport }[] = []

  async sendWeeklyReport(report: WeeklyReport, recipient: Recipient) {
    this.reports.push({ to: recipient.email, report })
  }
}
