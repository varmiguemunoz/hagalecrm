import type { LeadFields, LeadOrigin } from '@/modules/leads'
import type { IntakeMember } from '@/modules/intake/domain/intake-member'

export const LEAD_INTAKE = Symbol('LeadIntake')

export interface LeadIntake {
  findDuplicateId(crmId: string, fields: LeadFields): Promise<string | null>
  create(crmId: string, actorId: string, origin: LeadOrigin, fields: LeadFields): Promise<string>
  noteDuplicate(crmId: string, leadId: string, origin: LeadOrigin, fields: LeadFields): Promise<void>
  members(crmId: string): Promise<IntakeMember[]>
  addNote(crmId: string, leadId: string, text: string): Promise<void>
}
