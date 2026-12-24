import type { EmailDetail } from '@/core/email/email.types'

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

const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'America/Bogota' })

function detailsOf({ week, month, guaranteedLeadsPerMonth }: WeeklyReportData): EmailDetail[] {
  const details = [
    { label: 'Leads recibidos', value: String(week.received) },
    { label: 'Leads entregados', value: String(week.delivered) },
    { label: 'Contactados', value: String(week.contacted) },
    { label: 'Calificados', value: String(week.qualified) },
    { label: 'Ganados', value: String(week.won) },
    { label: 'Pendientes de primer contacto', value: String(week.pending) },
  ]
  if (guaranteedLeadsPerMonth === null) return details
  return [...details, { label: 'Entregados este mes / garantizados', value: `${month.delivered} / ${guaranteedLeadsPerMonth}` }]
}

function weeklyReportContent(report: WeeklyReportData) {
  const from = DATE.format(new Date(report.from))
  const to = DATE.format(new Date(report.to))
  return {
    subject: `Reporte semanal de ${report.crmName}`,
    intro: `Así le fue a ${report.crmName} esta semana (${from} – ${to}).`,
    details: detailsOf(report),
    action: 'Abrir el CRM',
    footer: 'Este reporte llega cada lunes. Un Admin del CRM puede cambiar quién lo recibe.',
  }
}

export { type WeeklyReportData, weeklyReportContent }
