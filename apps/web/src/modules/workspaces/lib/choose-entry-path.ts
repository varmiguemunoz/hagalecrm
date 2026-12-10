import type { Me, WorkspaceRef } from '@hagalecrm/shared'
import { ONBOARDING_PATH, SELECT_WORKSPACE_PATH, workspacePath } from '@/modules/workspaces/lib/workspace-paths'
import type { Memberships } from '@/modules/workspaces/types/workspaces.types'

function hasMembershipIn(memberships: Memberships, workspace: WorkspaceRef) {
  return memberships.some((membership) => membership.organizationType === workspace.kind && membership.organizationId === workspace.id)
}

function canStillOpen(memberships: Memberships, workspace: WorkspaceRef) {
  if (hasMembershipIn(memberships, workspace)) return true
  const reachableThroughAnAgency = memberships.some((membership) => membership.organizationType === 'agency')
  return workspace.kind === 'crm' && reachableThroughAnAgency
}

export function chooseEntryPath({ memberships, lastContext }: Pick<Me, 'memberships' | 'lastContext'>) {
  if (lastContext && canStillOpen(memberships, lastContext)) return workspacePath(lastContext)

  const agency = memberships.find((membership) => membership.organizationType === 'agency')
  if (agency) return workspacePath({ kind: 'agency', id: agency.organizationId })

  const [onlyCrm, ...otherCrms] = memberships
  if (onlyCrm && otherCrms.length === 0) return workspacePath({ kind: 'crm', id: onlyCrm.organizationId })
  if (onlyCrm) return SELECT_WORKSPACE_PATH

  return ONBOARDING_PATH
}
