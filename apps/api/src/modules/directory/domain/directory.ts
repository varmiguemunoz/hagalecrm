export interface CompanyFields {
  name: string
  website: string | null
  phone: string | null
  city: string | null
  notes: string | null
}

export interface ContactFields {
  name: string
  email: string | null
  phone: string | null
  jobTitle: string | null
  companyId: string | null
  notes: string | null
}

interface Entry {
  id: string
  crmId: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export type Company = CompanyFields & Entry
export type Contact = ContactFields & Entry

export interface DirectoryFilter {
  search?: string
  page: number
  pageSize: number
}

export interface DirectoryRepository<Fields, Item> {
  create(crmId: string, actorId: string, fields: Fields): Promise<Item>
  findById(crmId: string, id: string): Promise<Item | null>
  update(crmId: string, id: string, changes: Partial<Fields>): Promise<Item>
  delete(crmId: string, id: string): Promise<void>
  search(crmId: string, filter: DirectoryFilter): Promise<{ items: Item[]; total: number }>
}

export interface CompanyRepository extends DirectoryRepository<CompanyFields, Company> {
  findByName(crmId: string, name: string): Promise<Company | null>
  findByIds(crmId: string, ids: string[]): Promise<Company[]>
}

export interface ContactRepository extends DirectoryRepository<ContactFields, Contact> {
  findByEmailOrPhone(crmId: string, email: string | null, phone: string | null): Promise<Contact | null>
  listByCompany(crmId: string, companyId: string): Promise<Contact[]>
  unlinkCompany(crmId: string, companyId: string): Promise<void>
}

export const COMPANY_REPOSITORY = Symbol('CompanyRepository')
export const CONTACT_REPOSITORY = Symbol('ContactRepository')
