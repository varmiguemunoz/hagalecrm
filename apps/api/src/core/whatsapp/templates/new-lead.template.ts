interface LeadDetails {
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

interface NewLeadWhatsappData {
  crmName?: string
  lead?: LeadDetails | null
  link: string
}

const CALL_NOW = 'Llámalo lo más pronto posible, lo recomendable es en menos de 1 minuto.'
const MONEY = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 })

function valueOf({ valueCents, currency }: LeadDetails) {
  if (valueCents === null) return null
  return `${MONEY.format(valueCents / 100)} ${currency}`
}

function detailLines(lead: LeadDetails) {
  const details: [string, string | null][] = [
    ['Nombre', lead.name],
    ['Teléfono', lead.phone],
    ['Email', lead.email],
    ['Empresa', lead.company],
    ['Ciudad', lead.city],
    ['Fuente', lead.source],
    ['Campaña', lead.campaign],
    ['Valor', valueOf(lead)],
    ['Responsable', lead.ownerName],
    ...Object.entries(lead.attributes),
    ['Mensaje', lead.message],
  ]
  return details.filter(([, value]) => value).map(([label, value]) => `*${label}:* ${value}`)
}

function newLeadWhatsapp({ crmName = '', lead, link }: NewLeadWhatsappData) {
  if (!lead) return null
  return [`*Nuevo lead en ${crmName}*`, '', ...detailLines(lead), '', CALL_NOW, '', `Ábrelo aquí: ${link}`].join('\n')
}

export { type LeadDetails, type NewLeadWhatsappData, newLeadWhatsapp }
