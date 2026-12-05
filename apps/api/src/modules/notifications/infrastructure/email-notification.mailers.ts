import type { Notification } from '@/modules/notifications/domain/notification'
import type { NotificationMailer, Recipient } from '@/modules/notifications/domain/notification-ports'
import type { ReportMailer, WeeklyReport } from '@/modules/notifications/domain/report-ports'
import type { EmailSender } from '@/shared/domain/email-sender'
import { escapeHtml, renderEmail } from '@/shared/infrastructure/email/email-layout'

const FOOTER = 'Recibes este aviso porque eres parte de este CRM en HágaleCRM.'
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

export class EmailNotificationMailer implements NotificationMailer {
  constructor(
    private readonly email: EmailSender,
    private readonly frontendUrl: string,
  ) {}

  async send(notification: Notification, recipient: Recipient) {
    if (!recipient.email) return
    const { subject, intro, action } = copyOf(notification)
    const link = `${this.frontendUrl}${notification.link}`
    await this.email.send({
      to: recipient.email,
      subject,
      html: renderEmail({ intro, action, link, footer: FOOTER }),
      text: `${intro}\n\n${action}: ${link}`,
    })
  }
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 0;color:#5c574f">${escapeHtml(label)}</td><td style="padding:6px 0;text-align:right;font-weight:600">${escapeHtml(value)}</td></tr>`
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

export class EmailReportMailer implements ReportMailer {
  constructor(
    private readonly email: EmailSender,
    private readonly frontendUrl: string,
  ) {}

  async sendWeeklyReport(report: WeeklyReport, recipient: Recipient) {
    if (!recipient.email) return
    const period = `${DATE.format(report.from)} – ${DATE.format(report.to)}`
    const intro = `Así le fue a ${report.crmName} esta semana (${period}).`
    const rows = reportRows(report)
    const link = `${this.frontendUrl}/crm/${report.crmId}`
    await this.email.send({
      to: recipient.email,
      subject: `Reporte semanal de ${report.crmName}`,
      html: renderEmail({
        intro,
        body: `<table role="presentation" width="100%" style="font-size:15px">${rows.map(([label, value]) => row(label ?? '', value ?? '')).join('')}</table>`,
        action: 'Abrir el CRM',
        link,
        footer: 'Este reporte llega cada lunes. Un Admin del CRM puede cambiar quién lo recibe.',
      }),
      text: `${intro}\n\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${link}`,
    })
  }
}
