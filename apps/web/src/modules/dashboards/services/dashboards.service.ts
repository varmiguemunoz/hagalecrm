import {
  agencyDashboardSchema,
  crmDashboardSchema,
  type DashboardBlock,
  dashboardLayoutSchema,
  type DashboardQuery,
} from '@hagalecrm/shared'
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

  saveLayout: async (crmId: string, blocks: DashboardBlock[]) => {
    const response = await http.put(`/crms/${crmId}/dashboard-layout`, { blocks })
    return dashboardLayoutSchema.parse(response.data)
  },

  resetLayout: async (crmId: string) => {
    const response = await http.delete(`/crms/${crmId}/dashboard-layout`)
    return dashboardLayoutSchema.parse(response.data)
  },
}
