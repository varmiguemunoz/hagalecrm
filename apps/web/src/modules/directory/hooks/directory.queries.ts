import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { type DirectoryFilter, directoryService } from '@/modules/directory/services/directory.service'

export const directoryKeys = {
  all: (crmId: string) => ['directory', crmId] as const,
  contact: (crmId: string, contactId: string) => ['directory', crmId, 'contact', contactId] as const,
  company: (crmId: string, companyId: string) => ['directory', crmId, 'company', companyId] as const,
}

export const directoryQueries = {
  contacts: (crmId: string, filter: DirectoryFilter) =>
    queryOptions({
      queryKey: [...directoryKeys.all(crmId), 'contacts', filter],
      queryFn: () => directoryService.contacts(crmId, filter),
      placeholderData: keepPreviousData,
    }),

  companies: (crmId: string, filter: DirectoryFilter) =>
    queryOptions({
      queryKey: [...directoryKeys.all(crmId), 'companies', filter],
      queryFn: () => directoryService.companies(crmId, filter),
      placeholderData: keepPreviousData,
    }),

  contact: (crmId: string, contactId: string) =>
    queryOptions({ queryKey: directoryKeys.contact(crmId, contactId), queryFn: () => directoryService.contact(crmId, contactId) }),

  company: (crmId: string, companyId: string) =>
    queryOptions({ queryKey: directoryKeys.company(crmId, companyId), queryFn: () => directoryService.company(crmId, companyId) }),
}
