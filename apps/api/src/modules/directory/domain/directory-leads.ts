import type { Lead } from '@/modules/leads/domain/lead'

export const DIRECTORY_LEADS = Symbol('DirectoryLeads')

export interface DirectoryLeads {
  findLead(crmId: string, leadId: string): Promise<Lead | null>
  listBy(crmId: string, field: 'contactId' | 'companyId', entryId: string): Promise<Lead[]>
  link(crmId: string, leadId: string, actorId: string, links: { contactId: string; companyId: string | null }): Promise<Lead>
  unlink(crmId: string, field: 'contactId' | 'companyId', entryId: string): Promise<void>
}
