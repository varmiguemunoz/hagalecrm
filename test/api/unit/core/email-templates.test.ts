import { describe, expect, it } from 'vitest'
import { invitationEmail } from '@/core/email/templates/invitation.template'
import { leadAssignedEmail } from '@/core/email/templates/lead-assigned.template'
import { newLeadEmail } from '@/core/email/templates/new-lead.template'
import { systemAlarmEmail } from '@/core/email/templates/system-alarm.template'
import { taskAssignedEmail } from '@/core/email/templates/task-assigned.template'
import { taskDueEmail } from '@/core/email/templates/task-due.template'
import { weeklyReportEmail } from '@/core/email/templates/weekly-report.template'

const link = 'https://app.test/crm/c1?tab=a&view=b'
const linkInHtml = 'href="https://app.test/crm/c1?tab=a&amp;view=b"'

const lead = {
  name: 'Valentina Ríos',
  phone: '+57 300 123 4567',
  email: 'vale@example.com',
  company: null,
  city: 'Medellín',
  source: 'meta',
  campaign: null,
  valueCents: 250_000_000,
  currency: 'COP',
  attributes: { servicio: 'Ortodoncia' },
  ownerName: 'Pedro',
  message: 'Quiero una <b>cita</b>\nEl sábado',
}

describe('New lead email', () => {
  it('shows every detail of the lead in the html and in the text', async () => {
    const email = await newLeadEmail({ crmName: 'Clínica', leadName: lead.name, lead, link })

    expect(email.subject).toBe('Nuevo lead en Clínica: Valentina Ríos')
    for (const line of [
      'Llegó un lead nuevo a Clínica: Valentina Ríos.',
      'Nombre: Valentina Ríos',
      'Teléfono: +57 300 123 4567\n',
      'Email: vale@example.com\n',
      'Ciudad: Medellín',
      'Fuente: meta',
      'Valor: 2.500.000 COP',
      'Responsable: Pedro',
      'servicio: Ortodoncia',
      'Mensaje: Quiero una <b>cita</b>\nEl sábado',
      'Llámalo lo más pronto posible, lo recomendable es en menos de 1 minuto.',
      `Ver lead ${link}`,
    ]) {
      expect(email.text).toContain(line)
    }
    expect(email.html).toContain('href="tel:+573001234567"')
    expect(email.html).toContain('href="mailto:vale@example.com"')
    expect(email.html).toContain(linkInHtml)
  })

  it('escapes what the form sent and leaves out the empty fields', async () => {
    const { html, text } = await newLeadEmail({ crmName: 'Clínica', leadName: lead.name, lead, link })

    expect(html).toContain('Quiero una &lt;b&gt;cita&lt;/b&gt;<br/>El sábado')
    expect(html).not.toContain('<b>')
    expect(text).not.toContain('Empresa')
    expect(text).not.toContain('Campaña')
  })

  it('still tells about the lead when its details are missing', async () => {
    const { text } = await newLeadEmail({ crmName: 'Clínica', leadName: 'Vale', lead: null, link })

    expect(text).toContain('Llegó un lead nuevo a Clínica: Vale.')
    expect(text).toContain(`Ver lead ${link}`)
  })
})

describe('Notice emails', () => {
  it('tells who assigned the lead', async () => {
    const email = await leadAssignedEmail({ crmName: 'Clínica', actorName: 'Marta', leadName: 'Vale', link })

    expect(email.subject).toBe('Te asignaron a Vale')
    expect(email.text).toContain('Marta te asignó el lead Vale en Clínica.')
    expect(email.text).toContain(`Ver lead ${link}`)
    expect(email.html).toContain('Recibes este aviso porque eres parte de este CRM en HágaleCRM.')
    expect(email.html).toContain(linkInHtml)
  })

  it('tells about a new task even when nobody knows who assigned it', async () => {
    const email = await taskAssignedEmail({ crmName: 'Clínica', actorName: '', title: 'Llamar', link })

    expect(email.subject).toBe('Nueva tarea: Llamar')
    expect(email.text).toContain('Alguien de tu equipo te asignó la tarea "Llamar" en Clínica.')
    expect(email.html).toContain('Ver tarea')
  })

  it('tells when a task is due in Bogota time', async () => {
    const email = await taskDueEmail({ crmName: 'Clínica', title: 'Llamar', dueAt: '2026-12-07T14:30:00.000Z', link })

    expect(email.subject).toBe('Tarea por vencer: Llamar')
    expect(email.text).toMatch(/La tarea "Llamar" en Clínica vence 7 dic 2026, 9:30/)
    expect(email.html).toContain('Ver mis tareas')
  })
})

describe('Invitation email', () => {
  const invitation = { organizationName: 'Faro', role: 'seller', inviterName: 'Amy', link }

  it('invites in Spanish', async () => {
    const email = await invitationEmail({ ...invitation, language: 'es' })

    expect(email.subject).toBe('Te invitaron a Faro en HágaleCRM')
    expect(email.text).toContain('Amy te invitó a Faro como Vendedor.')
    expect(email.text).toContain(`Aceptar invitación ${link}`)
    expect(email.text).toContain('El enlace vence en 14 días.')
    expect(email.html).toMatch(/<html[^>]*lang="es"/)
  })

  it('invites in English', async () => {
    const email = await invitationEmail({ ...invitation, inviterName: null, language: 'en' })

    expect(email.subject).toBe("You're invited to Faro on HágaleCRM")
    expect(email.text).toContain('Someone on your team invited you to Faro as Seller.')
    expect(email.html).toMatch(/<html[^>]*lang="en"/)
    expect(email.html).toMatch(/<body[^>]*lang="en"/)
  })
})

describe('System alarm email', () => {
  it('shows what failed, its detail and where to look', async () => {
    const email = await systemAlarmEmail({ summary: 'El evento falló', detail: 'Último error: <timeout>', link })

    expect(email.subject).toBe('Alarma: El evento falló')
    expect(email.text).toContain('El evento falló\n\nÚltimo error: <timeout>')
    expect(email.text).toContain(`Revisar en HágaleCRM ${link}`)
    expect(email.html).toContain('Último error: &lt;timeout&gt;')
  })
})

describe('Weekly report email', () => {
  const numbers = { received: 12, delivered: 10, contacted: 8, qualified: 4, won: 1, pending: 2 }
  const report = { crmName: 'Clínica', from: '2026-11-30T13:00:00Z', to: '2026-12-07T13:00:00Z', week: numbers, month: numbers, link }

  it('shows the numbers of the week and the guarantee', async () => {
    const email = await weeklyReportEmail({ ...report, guaranteedLeadsPerMonth: 25 })

    expect(email.subject).toBe('Reporte semanal de Clínica')
    expect(email.text).toContain('Así le fue a Clínica esta semana (30 nov 2026 – 7 dic 2026).')
    expect(email.text).toContain('Leads recibidos: 12')
    expect(email.text).toContain('Entregados este mes / garantizados: 10 / 25')
    expect(email.html).toContain('Pendientes de primer contacto')
    expect(email.html).toContain(linkInHtml)
  })

  it('leaves the guarantee out when the CRM has none', async () => {
    const { text } = await weeklyReportEmail({ ...report, guaranteedLeadsPerMonth: null })

    expect(text).not.toContain('garantizados')
  })
})
