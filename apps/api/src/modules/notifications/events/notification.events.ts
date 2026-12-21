const NEW_LEAD_WHATSAPP_EVENT = 'notification.new_lead_whatsapp'

interface NewLeadWhatsapp {
  crmId: string
  leadId: string
  notificationId: string
  phone: string
}

export { NEW_LEAD_WHATSAPP_EVENT, type NewLeadWhatsapp }
