import type { EmailContent } from '@/core/email/email-sender'
import { renderEmailHtml, renderPart } from '@/core/email/email-templates'

const LANGUAGE = 'es'
const REPORT_FOOTER = 'Este reporte llega cada lunes. Un Admin del CRM puede cambiar quién lo recibe.'
const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'America/Bogota' })

interface ReportNumbers {
  received: number
  delivered: number
  contacted: number
  qualified: number
  won: number
  pending: number
}

interface WeeklyReportData {
  crmName: string
  from: Date | string
  to: Date | string
  week: ReportNumbers
  month: ReportNumbers
  guaranteedLeadsPerMonth: number | null
  link: string
}

function reportRows({ week, month, guaranteedLeadsPerMonth }: WeeklyReportData) {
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

function weeklyReportEmail(report: WeeklyReportData): EmailContent {
  const { crmName, link } = report
  const subject = `Reporte semanal de ${crmName}`
  const intro = `Así le fue a ${crmName} esta semana (${DATE.format(new Date(report.from))} – ${DATE.format(new Date(report.to))}).`
  const rows = reportRows(report)
  const rowsHtml = rows.map(([label = '', value = '']) => renderPart('stat-row', { label, value })).join('')
  return {
    subject,
    html: renderEmailHtml(
      'weekly-report',
      { language: LANGUAGE, subject, footer: REPORT_FOOTER },
      { intro, rows: rowsHtml, action: 'Abrir el CRM', link },
    ),
    text: `${intro}\n\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${link}`,
  }
}

export { type WeeklyReportData, weeklyReportEmail }
