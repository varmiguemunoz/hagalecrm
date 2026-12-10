import { type ConvertToAgency, workspaceRefSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const crmSettingsService = {
  convertToAgency: async (crmId: string, agency: ConvertToAgency) => {
    const response = await http.post(`/crms/${crmId}/convert-to-agency`, agency)
    return workspaceRefSchema.parse(response.data)
  },
}
