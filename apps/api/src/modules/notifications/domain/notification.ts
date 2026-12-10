export type NotificationType = 'new_lead' | 'lead_assigned' | 'task_assigned' | 'task_due'
export type NotificationParams = Record<string, string>

export interface Notification {
  id: string
  userId: string
  crmId: string
  type: NotificationType
  params: NotificationParams
  link: string
  readAt: Date | null
  createdAt: Date
}

export type NewNotification = Omit<Notification, 'id' | 'readAt' | 'createdAt'> & { sourceId?: string }

export interface NotificationPage {
  cursor?: string
  limit: number
}

export const NOTIFICATION_REPOSITORY = Symbol('NotificationRepository')

export interface NotificationRepository {
  createMany(notifications: NewNotification[]): Promise<Notification[]>
  list(userId: string, page: NotificationPage): Promise<{ items: Notification[]; nextCursor: string | null }>
  unreadCount(userId: string): Promise<number>
  markRead(userId: string, notificationId: string): Promise<void>
  markAllRead(userId: string): Promise<void>
}

export interface NotificationSettings {
  crmId: string
  newLeadRecipients: string[] | null
  weeklyReportRecipients: string[] | null
}

export const NOTIFICATION_SETTINGS_REPOSITORY = Symbol('NotificationSettingsRepository')

export interface NotificationSettingsRepository {
  get(crmId: string): Promise<NotificationSettings>
  save(settings: NotificationSettings): Promise<NotificationSettings>
}

export const leadLink = (crmId: string, leadId: string) => `/crm/${crmId}/leads/${leadId}`
export const tasksLink = (crmId: string) => `/crm/${crmId}/tasks`
