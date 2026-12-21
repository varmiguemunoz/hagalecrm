import type { LeadDetails, NewLeadMessage } from '@/modules/notifications/types/notification.types'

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

function newLeadWhatsappText({ crmName, lead, link }: NewLeadMessage, frontendUrl: string) {
  return [`*Nuevo lead en ${crmName}*`, '', ...detailLines(lead), '', CALL_NOW, '', `Ábrelo aquí: ${frontendUrl}${link}`].join('\n')
}

export { newLeadWhatsappText }
