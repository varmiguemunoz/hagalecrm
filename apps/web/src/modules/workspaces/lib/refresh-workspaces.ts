import { authQueries } from '@/modules/auth'
import { queryClient } from '@/modules/core/lib/query-client'

export async function refreshMyWorkspaces() {
  await queryClient.invalidateQueries({ queryKey: authQueries.me().queryKey })
}

export async function refreshAgencyWorkspaces(agencyId: string) {
  await queryClient.invalidateQueries({ queryKey: ['workspaces', 'agency', agencyId] })
}

export async function refreshCrmWorkspace(crmId: string) {
  await queryClient.invalidateQueries({ queryKey: ['workspaces', 'crm', crmId] })
}
