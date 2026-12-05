import type {
  Company,
  CompanyFields,
  CompanyRepository,
  Contact,
  ContactFields,
  ContactRepository,
  DirectoryFilter,
} from '@/modules/directory/domain/directory'
import { phoneKeyOf } from '@/modules/leads/domain/lead'
import { fakeObjectId } from '@test/support/fake-object-id'

class InMemoryEntries<Fields extends { name: string }, Item extends Fields & { id: string; crmId: string }> {
  items: Item[] = []

  protected add(crmId: string, actorId: string, fields: Fields) {
    const item = {
      ...fields,
      id: fakeObjectId(),
      crmId,
      createdBy: actorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as Item
    this.items.push(item)
    return item
  }

  async findById(crmId: string, id: string) {
    return this.items.find((item) => item.crmId === crmId && item.id === id) ?? null
  }

  async update(crmId: string, id: string, changes: Partial<Fields>) {
    const item = await this.findById(crmId, id)
    if (!item) throw new Error('Not found')
    Object.assign(item, changes)
    return item
  }

  async delete(crmId: string, id: string) {
    this.items = this.items.filter((item) => !(item.crmId === crmId && item.id === id))
  }

  async search(crmId: string, { page, pageSize }: DirectoryFilter) {
    const matches = this.items.filter((item) => item.crmId === crmId)
    return { items: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length }
  }
}

export class InMemoryCompanyRepository extends InMemoryEntries<CompanyFields, Company> implements CompanyRepository {
  async create(crmId: string, actorId: string, fields: CompanyFields) {
    return this.add(crmId, actorId, fields)
  }

  async findByName(crmId: string, name: string) {
    return this.items.find((company) => company.crmId === crmId && company.name.toLowerCase() === name.toLowerCase()) ?? null
  }

  async findByIds(crmId: string, ids: string[]) {
    return this.items.filter((company) => company.crmId === crmId && ids.includes(company.id))
  }
}

export class InMemoryContactRepository extends InMemoryEntries<ContactFields, Contact> implements ContactRepository {
  async create(crmId: string, actorId: string, fields: ContactFields) {
    return this.add(crmId, actorId, fields)
  }

  async findByEmailOrPhone(crmId: string, email: string | null, phone: string | null) {
    const key = phoneKeyOf(phone)
    const matches = (contact: Contact) => (email !== null && contact.email === email) || (key !== null && phoneKeyOf(contact.phone) === key)
    return this.items.find((contact) => contact.crmId === crmId && matches(contact)) ?? null
  }

  async listByCompany(crmId: string, companyId: string) {
    return this.items.filter((contact) => contact.crmId === crmId && contact.companyId === companyId)
  }

  async unlinkCompany(crmId: string, companyId: string) {
    for (const contact of await this.listByCompany(crmId, companyId)) contact.companyId = null
  }
}
