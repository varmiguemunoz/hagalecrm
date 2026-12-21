type NotificationEvent = 'invitation.sent' | 'lead.created' | 'lead.owner_changed' | 'task.assigned' | 'task.due' | 'report.weekly'

interface NotificationRecipient {
  userId: string | null
  email: string | null
  phone: string | null
}

interface InAppNotice {
  crmId: string
  type: string
  params: Record<string, string>
  link: string
}

interface NotificationMessage {
  recipient: NotificationRecipient
  data: object
  inApp?: InAppNotice
  idempotencyKey?: string
  notificationId?: string
  whatsappSentAt?: Date | null
}

interface DispatchResult {
  sent: number
  failures: unknown[]
}

export type { DispatchResult, InAppNotice, NotificationEvent, NotificationMessage, NotificationRecipient }
