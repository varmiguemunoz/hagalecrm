import { NOTICE_FOOTER } from '@/core/email/data/shared.data'
import type { EmailDetail } from '@/core/email/email.types'

interface NewLeadDetails {
  name: string
  phone: string | null
  email: string | null
  company: string | null
  city: string | null
  source: string | null
  campaign: string | null
  valueCents: number | null
  currency: string
  attributes: Record<string, string>
  ownerName: string | null
  message: string | null
}

interface NewLeadData {
  crmName: string
  leadName: string
  lead: NewLeadDetails | null
  link: string
}

const MONEY = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 })

function valueOf({ valueCents, currency }: NewLeadDetails) {
  if (valueCents === null) return null
  return `${MONEY.format(valueCents / 100)} ${currency}`
}

function phoneLink(phone: string | null) {
  return phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined
}

function emailLink(email: string | null) {
  return email ? `mailto:${email}` : undefined
}

function detailsOf(lead: NewLeadDetails): EmailDetail[] {
  const details = [
    { label: 'Nombre', value: lead.name },
    { label: 'Teléfono', value: lead.phone, href: phoneLink(lead.phone) },
    { label: 'Email', value: lead.email, href: emailLink(lead.email) },
    { label: 'Empresa', value: lead.company },
    { label: 'Ciudad', value: lead.city },
    { label: 'Fuente', value: lead.source },
    { label: 'Campaña', value: lead.campaign },
    { label: 'Valor', value: valueOf(lead) },
    { label: 'Responsable', value: lead.ownerName },
    ...Object.entries(lead.attributes).map(([label, value]) => ({ label, value })),
    { label: 'Mensaje', value: lead.message },
  ]
  return details.filter((detail): detail is EmailDetail => Boolean(detail.value))
}

function newLeadContent({ crmName, leadName, lead }: NewLeadData) {
  return {
    subject: `Nuevo lead en ${crmName}: ${leadName}`,
    intro: `Llegó un lead nuevo a ${crmName}: ${leadName}.`,
    details: lead ? detailsOf(lead) : [],
    advice: 'Llámalo lo más pronto posible, lo recomendable es en menos de 1 minuto.',
    action: 'Ver lead',
    footer: NOTICE_FOOTER,
  }
}

export { type NewLeadData, newLeadContent }
