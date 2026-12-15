import { Inject, Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { WHATSAPP_SENDER, type WhatsappSender } from '@/core/whatsapp/whatsapp-sender'
import type { LeadDetails } from '@/modules/notifications/domain/lead-details'
import type { NewLeadMessage, NewLeadMessenger } from '@/modules/notifications/ports/new-lead-messenger'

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

export function newLeadWhatsappText({ crmName, lead, link }: NewLeadMessage, frontendUrl: string) {
  return [`*Nuevo lead en ${crmName}*`, '', ...detailLines(lead), '', CALL_NOW, '', `Ábrelo aquí: ${frontendUrl}${link}`].join('\n')
}

@Injectable()
export class WhatsappNewLeadMessenger implements NewLeadMessenger {
  constructor(@Inject(WHATSAPP_SENDER) private readonly whatsapp: WhatsappSender) {}

  async send(message: NewLeadMessage) {
    await this.whatsapp.send({ to: message.phone, text: newLeadWhatsappText(message, env.FRONTEND_URL) })
  }
}
