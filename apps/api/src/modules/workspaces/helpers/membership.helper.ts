import type { AgencyRole, CrmRole, Role } from '@/modules/workspaces/types/membership.types'

const AGENCY_ROLES: Role[] = ['owner', 'agency_admin']

function isAgencyRole(role: Role): role is AgencyRole {
  return AGENCY_ROLES.includes(role)
}

function isCrmRole(role: Role): role is CrmRole {
  return !isAgencyRole(role)
}

export { isAgencyRole, isCrmRole }
