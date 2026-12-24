import type { EmailContent } from '@/core/email/email-sender'
import { invitationEmail } from '@/core/email/templates/invitation.template'
import { leadAssignedEmail } from '@/core/email/templates/lead-assigned.template'
import { newLeadEmail } from '@/core/email/templates/new-lead.template'
import { taskAssignedEmail } from '@/core/email/templates/task-assigned.template'
import { taskDueEmail } from '@/core/email/templates/task-due.template'
import { weeklyReportEmail } from '@/core/email/templates/weekly-report.template'
import type { NotificationEvent } from '@/core/notifications/notification.types'
import { newLeadWhatsapp } from '@/core/whatsapp/templates/new-lead.template'

type EmailTemplate = (data: never) => Promise<EmailContent>
type WhatsappTemplate = (data: never) => string | null

interface NotificationRoute {
  inApp: boolean
  email?: EmailTemplate
  whatsapp?: WhatsappTemplate
}

const NOTIFICATION_REGISTRY: Record<NotificationEvent, NotificationRoute> = {
  'invitation.sent': { inApp: false, email: invitationEmail },
  'lead.created': { inApp: true, email: newLeadEmail, whatsapp: newLeadWhatsapp },
  'lead.owner_changed': { inApp: true, email: leadAssignedEmail },
  'task.assigned': { inApp: true, email: taskAssignedEmail },
  'task.due': { inApp: true, email: taskDueEmail },
  'report.weekly': { inApp: false, email: weeklyReportEmail },
}

const NOTIFICATION_EVENTS = Object.keys(NOTIFICATION_REGISTRY) as NotificationEvent[]

export { type EmailTemplate, NOTIFICATION_EVENTS, NOTIFICATION_REGISTRY, type NotificationRoute, type WhatsappTemplate }
