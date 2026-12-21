import type { LeadFields, LeadOrigin } from '@/modules/leads'

interface IntakeMember {
  userId: string
  email: string | null
}

interface TakeLeadOptions {
  crmId: string
  actorId: string
  origin: LeadOrigin
  fields: LeadFields
  noteDuplicates: boolean
}

interface ImportLeadsCommand {
  crmId: string
  actorId: string
  firstRowNumber: number
  rows: Record<string, string>[]
}

interface ImportRowResult {
  rowNumber: number
  status: 'created' | 'duplicate' | 'error'
  leadId: string | null
  error: string | null
}

export type { ImportLeadsCommand, ImportRowResult, IntakeMember, TakeLeadOptions }
