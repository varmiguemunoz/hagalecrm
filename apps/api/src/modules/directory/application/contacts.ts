import type { Contact, ContactFields, CompanyRepository, ContactRepository, DirectoryFilter } from '@/modules/directory/domain/directory'
import type { DirectoryLeads } from '@/modules/directory/domain/directory-leads'
import { contactNotFound, normalizeContactEmail, unknownCompany } from '@/modules/directory/domain/directory-rules'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface ContactView extends Contact {
  companyName: string | null
}

export class ManageContacts {
  constructor(
    private readonly contacts: ContactRepository,
    private readonly companies: CompanyRepository,
    private readonly leads: DirectoryLeads,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async create(crmId: string, actorId: string, fields: ContactFields) {
    return this.unitOfWork.run(async () => {
      await this.assertCompany(crmId, fields.companyId)
      const contact = await this.contacts.create(crmId, actorId, { ...fields, email: normalizeContactEmail(fields.email) })
      return this.describe(crmId, contact)
    })
  }

  async update(crmId: string, contactId: string, changes: Partial<ContactFields>) {
    return this.unitOfWork.run(async () => {
      await this.find(crmId, contactId)
      await this.assertCompany(crmId, changes.companyId)
      const normalized = 'email' in changes ? { ...changes, email: normalizeContactEmail(changes.email) } : changes
      return this.describe(crmId, await this.contacts.update(crmId, contactId, normalized))
    })
  }

  async delete(crmId: string, contactId: string) {
    return this.unitOfWork.run(async () => {
      await this.find(crmId, contactId)
      await this.leads.unlink(crmId, 'contactId', contactId)
      await this.contacts.delete(crmId, contactId)
    })
  }

  async list(crmId: string, filter: DirectoryFilter) {
    const { items, total } = await this.contacts.search(crmId, filter)
    return { items: await this.withCompanyNames(crmId, items), total }
  }

  async detail(crmId: string, contactId: string) {
    const contact = await this.find(crmId, contactId)
    const [company, leads] = await Promise.all([
      contact.companyId ? this.companies.findById(crmId, contact.companyId) : null,
      this.leads.listBy(crmId, 'contactId', contactId),
    ])
    return { contact: { ...contact, companyName: company?.name ?? null }, company, leads }
  }

  async withCompanyNames(crmId: string, contacts: Contact[]): Promise<ContactView[]> {
    const companyIds = [...new Set(contacts.map((contact) => contact.companyId).filter((id) => id !== null))]
    const companies = companyIds.length ? await this.companies.findByIds(crmId, companyIds) : []
    const names = new Map(companies.map((company) => [company.id, company.name]))
    return contacts.map((contact) => ({ ...contact, companyName: contact.companyId ? (names.get(contact.companyId) ?? null) : null }))
  }

  private async describe(crmId: string, contact: Contact) {
    const [view] = await this.withCompanyNames(crmId, [contact])
    return view ?? { ...contact, companyName: null }
  }

  private async find(crmId: string, contactId: string) {
    const contact = await this.contacts.findById(crmId, contactId)
    if (!contact) throw contactNotFound()
    return contact
  }

  private async assertCompany(crmId: string, companyId: string | null | undefined) {
    if (companyId && !(await this.companies.findById(crmId, companyId))) throw unknownCompany()
  }
}
