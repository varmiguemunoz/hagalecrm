import type { AgencyRole, CrmRole } from '@/modules/organizations/domain/membership'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { AuthenticatedRequest } from '@/shared/infrastructure/http/auth.decorators'

export interface AgencyRequestAccess {
  kind: 'agency'
  organization: Organization
  role: AgencyRole
}

export interface CrmRequestAccess {
  kind: 'crm'
  organization: Organization
  role: CrmRole
}

export type WorkspaceRequestAccess = AgencyRequestAccess | CrmRequestAccess

export type WorkspaceRequest = AuthenticatedRequest & { access?: WorkspaceRequestAccess }
