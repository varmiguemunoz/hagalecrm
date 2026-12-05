import type { CompanyFields, CompanyRepository, ContactRepository, DirectoryFilter } from '@/modules/directory/domain/directory'
import type { DirectoryLeads } from '@/modules/directory/domain/directory-leads'
import { companyNotFound } from '@/modules/directory/domain/directory-rules'

export class ManageCompanies {
  constructor(
    private readonly companies: CompanyRepository,
    private readonly contacts: ContactRepository,
    private readonly leads: DirectoryLeads,
  ) {}

  create(crmId: string, actorId: string, fields: CompanyFields) {
    return this.companies.create(crmId, actorId, fields)
  }

  async update(crmId: string, companyId: string, changes: Partial<CompanyFields>) {
    await this.find(crmId, companyId)
    return this.companies.update(crmId, companyId, changes)
  }

  async delete(crmId: string, companyId: string) {
    await this.find(crmId, companyId)
    await Promise.all([this.contacts.unlinkCompany(crmId, companyId), this.leads.unlink(crmId, 'companyId', companyId)])
    await this.companies.delete(crmId, companyId)
  }

  list(crmId: string, filter: DirectoryFilter) {
    return this.companies.search(crmId, filter)
  }

  async detail(crmId: string, companyId: string) {
    const company = await this.find(crmId, companyId)
    const [contacts, leads] = await Promise.all([
      this.contacts.listByCompany(crmId, companyId),
      this.leads.listBy(crmId, 'companyId', companyId),
    ])
    return { company, contacts, leads }
  }

  private async find(crmId: string, companyId: string) {
    const company = await this.companies.findById(crmId, companyId)
    if (!company) throw companyNotFound()
    return company
  }
}
