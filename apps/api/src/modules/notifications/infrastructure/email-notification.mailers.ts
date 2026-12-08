import type { Notification } from '@/modules/notifications/domain/notification'
import type { NotificationMailer, Recipient } from '@/modules/notifications/domain/notification-ports'
import type { ReportMailer, WeeklyReport } from '@/modules/notifications/domain/report-ports'
import type { Email, EmailSender } from '@/shared/domain/email-sender'
import { renderEmailHtml, renderPart } from '@/shared/infrastructure/email/email-templates'

const LANGUAGE = 'es'
const NOTIFICATION_FOOTER = 'Recibes este aviso porque eres parte de este CRM en HágaleCRM.'
const REPORT_FOOTER = 'Este reporte llega cada lunes. Un Admin del CRM puede cambiar quién lo recibe.'
const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })
const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'America/Bogota' })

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

function reportRows({ week, month, guaranteedLeadsPerMonth }: WeeklyReport) {
  const guarantee =
    guaranteedLeadsPerMonth === null ? [] : [['Entregados este mes / garantizados', `${month.delivered} / ${guaranteedLeadsPerMonth}`]]
  return [
    ['Leads recibidos', String(week.received)],
    ['Leads entregados', String(week.delivered)],
    ['Contactados', String(week.contacted)],
    ['Calificados', String(week.qualified)],
    ['Ganados', String(week.won)],
    ['Pendientes de primer contacto', String(week.pending)],
    ...guarantee,
  ]
}

export function weeklyReportEmail(report: WeeklyReport, to: string, frontendUrl: string): Email {
  const subject = `Reporte semanal de ${report.crmName}`
  const intro = `Así le fue a ${report.crmName} esta semana (${DATE.format(report.from)} – ${DATE.format(report.to)}).`
  const rows = reportRows(report)
  const link = `${frontendUrl}/crm/${report.crmId}`
  const rowsHtml = rows.map(([label = '', value = '']) => renderPart('stat-row', { label, value })).join('')
  return {
    to,
    subject,
    html: renderEmailHtml(
      'weekly-report',
      { language: LANGUAGE, subject, footer: REPORT_FOOTER },
      { intro, rows: rowsHtml, action: 'Abrir el CRM', link },
    ),
    text: `${intro}\n\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${link}`,
  }
}

export class EmailNotificationMailer implements NotificationMailer {
  constructor(
    private readonly email: EmailSender,
    private readonly frontendUrl: string,
  ) {}

  async send(notification: Notification, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(notificationEmail(notification, recipient.email, this.frontendUrl))
  }
}

export class EmailReportMailer implements ReportMailer {
  constructor(
    private readonly email: EmailSender,
    private readonly frontendUrl: string,
  ) {}

  async sendWeeklyReport(report: WeeklyReport, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(weeklyReportEmail(report, recipient.email, this.frontendUrl))
  }
}
