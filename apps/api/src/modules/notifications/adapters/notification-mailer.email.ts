import { Inject, Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EMAIL_SENDER, type Email, type EmailSender } from '@/core/email/email-sender'
import { renderEmailHtml } from '@/core/email/email-templates'
import type { Notification } from '@/modules/notifications/domain/notification'
import type { Recipient } from '@/modules/notifications/domain/recipient'
import type { NotificationMailer } from '@/modules/notifications/ports/notification-mailer'

const LANGUAGE = 'es'
const NOTIFICATION_FOOTER = 'Recibes este aviso porque eres parte de este CRM en HágaleCRM.'
const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })

function copyOf({ type, params }: Notification) {
  const crm = params.crmName ?? ''
  const actor = params.actorName || 'Alguien de tu equipo'
  switch (type) {
    case 'new_lead':
      return {
        subject: `Nuevo lead en ${crm}: ${params.leadName}`,
        intro: `Llegó un lead nuevo a ${crm}: ${params.leadName}.`,
        action: 'Ver lead',
      }
    case 'lead_assigned':
      return {
        subject: `Te asignaron a ${params.leadName}`,
        intro: `${actor} te asignó el lead ${params.leadName} en ${crm}.`,
        action: 'Ver lead',
      }
    case 'task_assigned':
      return {
        subject: `Nueva tarea: ${params.title}`,
        intro: `${actor} te asignó la tarea "${params.title}" en ${crm}.`,
        action: 'Ver tarea',
      }
    case 'task_due': {
      const due = params.dueAt ? DATE_TIME.format(new Date(params.dueAt)) : ''
      return {
        subject: `Tarea por vencer: ${params.title}`,
        intro: `La tarea "${params.title}" en ${crm} vence ${due}.`,
        action: 'Ver mis tareas',
      }
    }
  }
}

export function notificationEmail(notification: Notification, to: string, frontendUrl: string): Email {
  const { subject, intro, action } = copyOf(notification)
  const link = `${frontendUrl}${notification.link}`
  return {
    to,
    subject,
    html: renderEmailHtml('message', { language: LANGUAGE, subject, footer: NOTIFICATION_FOOTER }, { intro, action, link }),
    text: `${intro}\n\n${action}: ${link}`,
    idempotencyKey: `notification-${notification.id}`,
  }
}

@Injectable()
export class EmailNotificationMailer implements NotificationMailer {
  constructor(@Inject(EMAIL_SENDER) private readonly email: EmailSender) {}

  async send(notification: Notification, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(notificationEmail(notification, recipient.email, env.FRONTEND_URL))
  }
}
