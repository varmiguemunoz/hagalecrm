import type { PeriodSummary } from '@/modules/leads'

type NotificationType = 'new_lead' | 'lead_assigned' | 'task_assigned' | 'task_due'
type NotificationParams = Record<string, string>

interface Notification {
  id: string
  userId: string
  crmId: string
  type: NotificationType
  params: NotificationParams
  link: string
  readAt: Date | null
  whatsappSentAt: Date | null
  createdAt: Date
}

type NewNotification = Omit<Notification, 'id' | 'readAt' | 'whatsappSentAt' | 'createdAt'> & { sourceId?: string }

interface NotificationSettings {
  crmId: string
  newLeadRecipients: string[] | null
  weeklyReportRecipients: string[] | null
}

interface NotificationPage {
  cursor?: string
  limit: number
}

interface Recipient {
  userId: string
  email: string | null
  phone: string | null
  name: string | null
}

interface WeeklyReport {
  crmId: string
  crmName: string
  from: Date
  to: Date
  week: PeriodSummary
  month: PeriodSummary
  guaranteedLeadsPerMonth: number | null
}

interface Notice {
  crmId: string
  userIds: string[]
  exceptUserId?: string
  type: NotificationType
  params: NotificationParams
  link: string
}

interface DueTask {
  crmId: string
  title: string
  assigneeId: string
  dueAt: Date | string
}

export type {
  DueTask,
  NewNotification,
  Notice,
  Notification,
  NotificationPage,
  NotificationParams,
  NotificationSettings,
  NotificationType,
  Recipient,
  WeeklyReport,
}
