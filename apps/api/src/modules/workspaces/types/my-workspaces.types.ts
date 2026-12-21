import type { Organization } from '@/modules/workspaces/types/organization.types'
import type { Role } from '@/modules/workspaces/types/membership.types'
import type { WorkspaceRef } from '@/modules/workspaces/types/workspace-ref.types'

interface MembershipWithOrganization {
  organization: Organization
  role: Role
}

interface MyWorkspaces {
  memberships: MembershipWithOrganization[]
  lastContext: WorkspaceRef | null
}

export type { MembershipWithOrganization, MyWorkspaces }
