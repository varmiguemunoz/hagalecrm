import type { Company as CompanyResponse, Contact as ContactResponse } from '@hagalecrm/shared'
import type { ContactView } from '@/modules/directory/application/contacts'
import type { Company } from '@/modules/directory/domain/directory'

export function toCompanyResponse(company: Company): CompanyResponse {
  return {
    id: company.id,
    name: company.name,
    website: company.website,
    phone: company.phone,
    city: company.city,
    notes: company.notes,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
  }
}

export function toContactResponse(contact: ContactView): ContactResponse {
  return {
    id: contact.id,
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    jobTitle: contact.jobTitle,
    companyId: contact.companyId,
    companyName: contact.companyName,
    notes: contact.notes,
    createdAt: contact.createdAt.toISOString(),
    updatedAt: contact.updatedAt.toISOString(),
  }
}
