import type { LeadFields, PeriodSummary } from '@/modules/leads'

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

type SharedLeadFields = 'name' | 'phone' | 'email' | 'company' | 'city' | 'source' | 'campaign' | 'valueCents' | 'currency' | 'attributes'

interface LeadDetails extends Pick<LeadFields, SharedLeadFields> {
  ownerName: string | null
  message: string | null
}

interface NewLeadMessage {
  phone: string
  crmName: string
  lead: LeadDetails
  link: string
}

interface LeadEvent {
  crmId: string
  leadId: string
  leadName: string
  actorId: string
}

interface TaskEvent {
  crmId: string
  leadId: string
  title: string
  assigneeId: string
  actorId: string
}

interface NotifyCommand {
  crmId: string
  userIds: string[]
  exceptUserId?: string
  type: NotificationType
  params: NotificationParams
  link: string
  sourceId?: string
}

export type {
  LeadDetails,
  LeadEvent,
  NewLeadMessage,
  NewNotification,
  Notification,
  NotificationPage,
  NotificationParams,
  NotificationSettings,
  NotificationType,
  NotifyCommand,
  Recipient,
  TaskEvent,
  WeeklyReport,
}
