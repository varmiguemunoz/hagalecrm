import type { DirectoryLeads } from '@/modules/directory/domain/directory-leads'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'

const MAX_LINKED_LEADS = 100

export class RepositoryDirectoryLeads implements DirectoryLeads {
  constructor(private readonly leads: LeadRepository) {}

  findLead(crmId: string, leadId: string) {
    return this.leads.findById(crmId, leadId)
  }

  async listBy(crmId: string, field: 'contactId' | 'companyId', entryId: string) {
    const { items } = await this.leads.search(crmId, { [field]: entryId, page: 1, pageSize: MAX_LINKED_LEADS })
    return items
  }

  link(crmId: string, leadId: string, actorId: string, links: { contactId: string; companyId: string | null }) {
    return this.leads.update(crmId, leadId, { ...links, updatedBy: actorId })
  }

  unlink(crmId: string, field: 'contactId' | 'companyId', entryId: string) {
    return this.leads.unlinkDirectoryEntry(crmId, field, entryId)
  }
}
