import { DomainError } from '@/shared/domain/domain-error'
import { type AgencyRole, type CrmRole, isAgencyRole, isCrmRole, type Membership } from './membership'
import { type Organization, isAgency, isCrm } from './organization'
import type { WorkspaceRef } from './workspace-ref'

export function resolveAgencyRole(agency: Organization, userMemberships: Membership[]): AgencyRole | null {
  if (!isAgency(agency)) return null

  const membership = userMemberships.find((candidate) => candidate.organizationId === agency.id)
  if (!membership || !isAgencyRole(membership.role)) return null
  return membership.role
}

export function resolveCrmRole(crm: Organization, userMemberships: Membership[]): CrmRole | null {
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

export function canOpenWorkspace(workspace: WorkspaceRef, organization: Organization, userMemberships: Membership[]) {
  if (workspace.id !== organization.id) return false
  if (workspace.kind === 'agency') return resolveAgencyRole(organization, userMemberships) !== null
  return resolveCrmRole(organization, userMemberships) !== null
}

export function noWorkspaceAccessError() {
  return new DomainError('FORBIDDEN', 'You do not have access to this workspace')
}
