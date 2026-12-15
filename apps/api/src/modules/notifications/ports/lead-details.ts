import type { LeadDetails } from '@/modules/notifications/domain/lead-details'

export const LEAD_DETAILS = Symbol('LeadDetails')

export interface LeadDetailsReader {
  find(crmId: string, leadId: string): Promise<LeadDetails | null>
}
