import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { LeadFields, LeadOrigin } from '@/modules/leads/domain/lead'

export interface TakeLeadOptions {
  crmId: string
  actorId: string
  origin: LeadOrigin
  fields: LeadFields
  noteDuplicates: boolean
}

export async function takeLead(leads: LeadIntake, { crmId, actorId, origin, fields, noteDuplicates }: TakeLeadOptions) {
  const existingId = await leads.findDuplicateId(crmId, fields)
  if (existingId) {
    if (noteDuplicates) await leads.noteDuplicate(crmId, existingId, origin, fields)
    return { status: 'duplicate' as const, leadId: existingId }
  }

  return { status: 'created' as const, leadId: await leads.create(crmId, actorId, origin, fields) }
}
