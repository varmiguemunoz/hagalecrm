import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { agencyCrmsService } from '@/modules/agency-crms/services/agency-crms.service'
import type { CrmListFilter } from '@/modules/agency-crms/types/agency-crms.types'

export const agencyCrmsKeys = {
  all: (agencyId: string) => ['agency-crms', agencyId] as const,
  detail: (agencyId: string, crmId: string) => ['agency-crms', agencyId, 'detail', crmId] as const,
}

export const agencyCrmsQueries = {
  list: (agencyId: string, filter: CrmListFilter) =>
    queryOptions({
      queryKey: [...agencyCrmsKeys.all(agencyId), 'list', filter],
      queryFn: () => agencyCrmsService.list(agencyId, filter),
      placeholderData: keepPreviousData,
    }),

  detail: (agencyId: string, crmId: string) =>
    queryOptions({
      queryKey: agencyCrmsKeys.detail(agencyId, crmId),
      queryFn: () => agencyCrmsService.get(agencyId, crmId),
    }),

  clientAgreement: (crmId: string) =>
    queryOptions({
      queryKey: ['crm-agreement', crmId],
      queryFn: () => agencyCrmsService.getClientAgreement(crmId),
    }),
}
