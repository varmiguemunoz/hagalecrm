import type { WorkspaceRef } from '@hagalecrm/shared'

export const SELECT_WORKSPACE_PATH = '/select-workspace'
export const ONBOARDING_PATH = '/onboarding'

export function agencyPath(agencyId: string) {
  return `/agency/${agencyId}`
}

export function crmPath(crmId: string) {
  return `/crm/${crmId}`
}

export function workspacePath(workspace: WorkspaceRef) {
  return workspace.kind === 'agency' ? agencyPath(workspace.id) : crmPath(workspace.id)
}
