export type AgencyRole = 'owner' | 'agency_admin'
export type CrmRole = 'admin' | 'seller'
export type Role = AgencyRole | CrmRole

export interface Membership {
  userId: string
  organizationId: string
  role: Role
}

export interface MemberSince extends Membership {
  joinedAt: Date
}

const AGENCY_ROLES: Role[] = ['owner', 'agency_admin']

export function isAgencyRole(role: Role): role is AgencyRole {
  return AGENCY_ROLES.includes(role)
}

export function isCrmRole(role: Role): role is CrmRole {
  return !isAgencyRole(role)
}
