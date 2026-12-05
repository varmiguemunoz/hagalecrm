import { agencyDashboardSchema, crmDashboardSchema, type DashboardQuery } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const dashboardsService = {
  crm: async (crmId: string, query: DashboardQuery) => {
    const response = await http.get(`/crms/${crmId}/dashboard`, { params: query })
    return crmDashboardSchema.parse(response.data)
  },

  agency: async (agencyId: string, query: DashboardQuery) => {
    const response = await http.get(`/agencies/${agencyId}/dashboard`, { params: query })
    return agencyDashboardSchema.parse(response.data)
  },
}
