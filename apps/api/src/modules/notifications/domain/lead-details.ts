import type { LeadFields } from '@/modules/leads'

type SharedLeadFields = 'name' | 'phone' | 'email' | 'company' | 'city' | 'source' | 'campaign' | 'valueCents' | 'currency' | 'attributes'

export interface LeadDetails extends Pick<LeadFields, SharedLeadFields> {
  ownerName: string | null
  message: string | null
}
