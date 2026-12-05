import type { CompanyRepository, ContactRepository } from '@/modules/directory/domain/directory'
import type { LeadDirectory } from '@/modules/leads/domain/lead-directory'

export class RepositoryLeadDirectory implements LeadDirectory {
  constructor(
    private readonly contacts: ContactRepository,
    private readonly companies: CompanyRepository,
  ) {}

  async contactExists(crmId: string, contactId: string) {
    return (await this.contacts.findById(crmId, contactId)) !== null
  }

  async companyExists(crmId: string, companyId: string) {
    return (await this.companies.findById(crmId, companyId)) !== null
  }
}
