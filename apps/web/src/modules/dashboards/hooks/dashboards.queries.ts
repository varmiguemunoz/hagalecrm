import type { DashboardQuery } from '@hagalecrm/shared'
import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { dashboardsService } from '@/modules/dashboards/services/dashboards.service'

const ONE_MINUTE = 60_000

export const dashboardsQueries = {
  crm: (crmId: string, query: DashboardQuery) =>
    queryOptions({
      queryKey: ['dashboards', 'crm', crmId, query],
      queryFn: () => dashboardsService.crm(crmId, query),
      placeholderData: keepPreviousData,
      staleTime: ONE_MINUTE,
    }),

  agency: (agencyId: string, query: DashboardQuery) =>
    queryOptions({
      queryKey: ['dashboards', 'agency', agencyId, query],
      queryFn: () => dashboardsService.agency(agencyId, query),
      placeholderData: keepPreviousData,
      staleTime: ONE_MINUTE,
    }),
}
