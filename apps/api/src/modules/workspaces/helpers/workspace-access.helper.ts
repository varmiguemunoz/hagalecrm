import { isAgencyRole, isCrmRole } from '@/modules/workspaces/helpers/membership.helper'
import { isAgency, isCrm } from '@/modules/workspaces/helpers/organization.helper'
import type { AgencyRole, CrmRole, Membership } from '@/modules/workspaces/types/membership.types'
import type { Organization } from '@/modules/workspaces/types/organization.types'
import type { WorkspaceRef } from '@/modules/workspaces/types/workspace-ref.types'

function resolveAgencyRole(agency: Organization, userMemberships: Membership[]): AgencyRole | null {
  if (!isAgency(agency)) return null

  const membership = userMemberships.find((candidate) => candidate.organizationId === agency.id)
  if (!membership || !isAgencyRole(membership.role)) return null
  return membership.role
}

function resolveCrmRole(crm: Organization, userMemberships: Membership[]): CrmRole | null {
  if (!isCrm(crm)) return null
  if (belongsToUserAgency(crm, userMemberships)) return 'admin'
  if (crm.status === 'inactive') return null

  const membership = userMemberships.find((candidate) => candidate.organizationId === crm.id)
  if (!membership || !isCrmRole(membership.role)) return null
  return membership.role
}

function belongsToUserAgency(crm: Organization, userMemberships: Membership[]) {
  if (!crm.parentAgencyId) return false

  return userMemberships.some((membership) => membership.organizationId === crm.parentAgencyId && isAgencyRole(membership.role))
}

function canOpenWorkspace(workspace: WorkspaceRef, organization: Organization, userMemberships: Membership[]) {
  if (workspace.id !== organization.id) return false
  if (workspace.kind === 'agency') return resolveAgencyRole(organization, userMemberships) !== null
  return resolveCrmRole(organization, userMemberships) !== null
}

export { canOpenWorkspace, resolveAgencyRole, resolveCrmRole }
