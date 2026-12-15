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
  whatsappSentAt: Date | null
  createdAt: Date
}

export type NewNotification = Omit<Notification, 'id' | 'readAt' | 'whatsappSentAt' | 'createdAt'> & { sourceId?: string }

export interface NotificationSettings {
  crmId: string
  newLeadRecipients: string[] | null
  weeklyReportRecipients: string[] | null
}

export const leadLink = (crmId: string, leadId: string) => `/crm/${crmId}/leads/${leadId}`
export const tasksLink = (crmId: string) => `/crm/${crmId}/tasks`
