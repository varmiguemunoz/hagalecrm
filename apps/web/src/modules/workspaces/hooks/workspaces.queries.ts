import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { workspacesService } from '@/modules/workspaces/services/workspaces.service'
import type { AgencyCrmsFilter } from '@/modules/workspaces/types/workspaces.types'

export const workspacesQueries = {
  agency: (agencyId: string) =>
    queryOptions({
      queryKey: ['workspaces', 'agency', agencyId],
      queryFn: () => workspacesService.getAgency(agencyId),
      staleTime: 5 * 60_000,
    }),

  crm: (crmId: string) =>
    queryOptions({
      queryKey: ['workspaces', 'crm', crmId],
      queryFn: () => workspacesService.getCrm(crmId),
      staleTime: 5 * 60_000,
    }),

  agencyCrms: (agencyId: string, filter: AgencyCrmsFilter) =>
    queryOptions({
      queryKey: ['workspaces', 'agency', agencyId, 'crms', filter],
      queryFn: () => workspacesService.listAgencyCrms(agencyId, filter),
      placeholderData: keepPreviousData,
    }),
}
