export const NEW_LEAD_WHATSAPP_QUEUE = Symbol('NewLeadWhatsappQueue')
export const NEW_LEAD_WHATSAPP_EVENT = 'notification.new_lead_whatsapp'

export interface NewLeadWhatsapp {
  crmId: string
  leadId: string
  notificationId: string
  phone: string
}

export interface NewLeadWhatsappQueue {
  add(whatsapp: NewLeadWhatsapp): Promise<void>
}
