import { type CreateAgency, type CreateCrm, workspaceRefSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const onboardingService = {
  createAgency: async (agency: CreateAgency) => {
    const response = await http.post('/onboarding/agency', agency)
    return workspaceRefSchema.parse(response.data)
  },

  createCrm: async (crm: CreateCrm) => {
    const response = await http.post('/onboarding/crm', crm)
    return workspaceRefSchema.parse(response.data)
  },
}
