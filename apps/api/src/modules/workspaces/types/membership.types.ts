type AgencyRole = 'owner' | 'agency_admin'
type CrmRole = 'admin' | 'seller'
type Role = AgencyRole | CrmRole

interface Membership {
  userId: string
  organizationId: string
  role: Role
}

interface MemberSince extends Membership {
  joinedAt: Date
}

export type { AgencyRole, CrmRole, MemberSince, Membership, Role }
