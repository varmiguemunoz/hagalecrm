import { agencyCrmPageSchema, agencyWorkspaceSchema, crmWorkspaceSchema, type WorkspaceRef } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'
import type { AgencyCrmsFilter } from '@/modules/workspaces/types/workspaces.types'

const CRMS_PAGE_SIZE = 20

export const workspacesService = {
  getAgency: async (agencyId: string) => {
    const response = await http.get(`/agencies/${agencyId}`)
    return agencyWorkspaceSchema.parse(response.data)
  },

  getCrm: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}`)
    return crmWorkspaceSchema.parse(response.data)
  },

  listAgencyCrms: async (agencyId: string, { search, page }: AgencyCrmsFilter) => {
    const params = { page, pageSize: CRMS_PAGE_SIZE, search: search || undefined }
    const response = await http.get(`/agencies/${agencyId}/crms`, { params })
    return agencyCrmPageSchema.parse(response.data)
  },

  saveLastContext: async (workspace: WorkspaceRef) => {
    await http.put('/me/last-context', workspace)
  },
}
