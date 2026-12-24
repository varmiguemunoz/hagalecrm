import { type ConvertToAgency, type CrmType, crmWorkspaceSchema, workspaceRefSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const crmSettingsService = {
  convertToAgency: async (crmId: string, agency: ConvertToAgency) => {
    const response = await http.post(`/crms/${crmId}/convert-to-agency`, agency)
    return workspaceRefSchema.parse(response.data)
  },

  changeType: async (crmId: string, crmType: CrmType) => {
    const response = await http.patch(`/crms/${crmId}/type`, { crmType })
    return crmWorkspaceSchema.parse(response.data)
  },

  deleteCrm: async (crmId: string) => {
    await http.delete(`/crms/${crmId}`)
  },
}
