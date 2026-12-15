import type { LeadDetails } from '@/modules/notifications/domain/lead-details'

export const NEW_LEAD_MESSENGER = Symbol('NewLeadMessenger')

export interface NewLeadMessage {
  phone: string
  crmName: string
  lead: LeadDetails
  link: string
}

export interface NewLeadMessenger {
  send(message: NewLeadMessage): Promise<void>
}
