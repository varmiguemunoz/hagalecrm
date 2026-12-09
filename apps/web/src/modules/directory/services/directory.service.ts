import {
  type CompanyFields,
  companyDetailSchema,
  companyPageSchema,
  companySchema,
  type ContactFields,
  contactDetailSchema,
  contactPageSchema,
  contactSchema,
  leadContactLinkSchema,
  type UpdateCompany,
  type UpdateContact,
} from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'
import type { DirectoryFilter } from '@/modules/directory/types/directory.types'

const DIRECTORY_PAGE_SIZE = 25

const listParams = ({ search, page }: DirectoryFilter) => ({ page, pageSize: DIRECTORY_PAGE_SIZE, search: search || undefined })

export const directoryService = {
  companies: async (crmId: string, filter: DirectoryFilter) => {
    const response = await http.get(`/crms/${crmId}/companies`, { params: listParams(filter) })
    return companyPageSchema.parse(response.data)
  },

  company: async (crmId: string, companyId: string) => {
    const response = await http.get(`/crms/${crmId}/companies/${companyId}`)
    return companyDetailSchema.parse(response.data)
  },

  createCompany: async (crmId: string, fields: CompanyFields) => {
    const response = await http.post(`/crms/${crmId}/companies`, fields)
    return companySchema.parse(response.data)
  },

  updateCompany: async (crmId: string, companyId: string, changes: UpdateCompany) => {
    const response = await http.patch(`/crms/${crmId}/companies/${companyId}`, changes)
    return companySchema.parse(response.data)
  },

  deleteCompany: async (crmId: string, companyId: string) => {
    await http.delete(`/crms/${crmId}/companies/${companyId}`)
  },

  contacts: async (crmId: string, filter: DirectoryFilter) => {
    const response = await http.get(`/crms/${crmId}/contacts`, { params: listParams(filter) })
    return contactPageSchema.parse(response.data)
  },

  contact: async (crmId: string, contactId: string) => {
    const response = await http.get(`/crms/${crmId}/contacts/${contactId}`)
    return contactDetailSchema.parse(response.data)
  },

  createContact: async (crmId: string, fields: ContactFields) => {
    const response = await http.post(`/crms/${crmId}/contacts`, fields)
    return contactSchema.parse(response.data)
  },

  updateContact: async (crmId: string, contactId: string, changes: UpdateContact) => {
    const response = await http.patch(`/crms/${crmId}/contacts/${contactId}`, changes)
    return contactSchema.parse(response.data)
  },

  deleteContact: async (crmId: string, contactId: string) => {
    await http.delete(`/crms/${crmId}/contacts/${contactId}`)
  },

  linkLeadToContact: async (crmId: string, leadId: string) => {
    const response = await http.post(`/crms/${crmId}/leads/${leadId}/contact`)
    return leadContactLinkSchema.parse(response.data)
  },
}
