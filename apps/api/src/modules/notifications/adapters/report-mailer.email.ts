import { Inject, Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EMAIL_SENDER, type Email, type EmailSender } from '@/core/email/email-sender'
import { renderEmailHtml, renderPart } from '@/core/email/email-templates'
import type { Recipient } from '@/modules/notifications/domain/recipient'
import type { WeeklyReport } from '@/modules/notifications/domain/weekly-report'
import type { ReportMailer } from '@/modules/notifications/ports/report-mailer'

const LANGUAGE = 'es'
const REPORT_FOOTER = 'Este reporte llega cada lunes. Un Admin del CRM puede cambiar quién lo recibe.'
const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'America/Bogota' })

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

@Injectable()
export class EmailReportMailer implements ReportMailer {
  constructor(@Inject(EMAIL_SENDER) private readonly email: EmailSender) {}

  async sendWeeklyReport(report: WeeklyReport, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(weeklyReportEmail(report, recipient.email, env.FRONTEND_URL))
  }
}
