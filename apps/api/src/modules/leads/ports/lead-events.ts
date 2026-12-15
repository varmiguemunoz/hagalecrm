import type { LeadNotice } from '@/modules/leads/ports/lead-notifier'

export const LEAD_EVENTS = {
  created: 'lead.created',
  ownerChanged: 'lead.owner_changed',
} as const

export interface LeadOwnerChange extends LeadNotice {
  ownerId: string
}
