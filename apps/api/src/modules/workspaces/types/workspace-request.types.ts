import type { AuthenticatedRequest } from '@/core/http/auth.decorators'
import type { AgencyRole, CrmRole } from '@/modules/workspaces/types/membership.types'
import type { Organization } from '@/modules/workspaces/types/organization.types'

interface AgencyRequestAccess {
  kind: 'agency'
  organization: Organization
  role: AgencyRole
}

interface CrmRequestAccess {
  kind: 'crm'
  organization: Organization
  role: CrmRole
}

type WorkspaceRequestAccess = AgencyRequestAccess | CrmRequestAccess

type WorkspaceRequest = AuthenticatedRequest & { access?: WorkspaceRequestAccess }

export type { AgencyRequestAccess, CrmRequestAccess, WorkspaceRequest, WorkspaceRequestAccess }
