import type { LeadOrigin } from '@/modules/leads/domain/lead'

export const LEAD_NOTIFIER = Symbol('LeadNotifier')

export interface LeadNotice {
  crmId: string
  leadId: string
  leadName: string
  actorId: string
}

export interface LeadNotifier {
  leadCreated(notice: LeadNotice, origin: LeadOrigin): Promise<void>
  ownerChanged(notice: LeadNotice, ownerId: string): Promise<void>
}
