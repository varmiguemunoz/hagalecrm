import type { AgencyRole, CrmRole } from '@/modules/workspaces/types/membership.types'
import type { Organization } from '@/modules/workspaces/types/organization.types'

interface AgencyAccess {
  agency: Organization
  role: AgencyRole
}

interface CrmAccess {
  crm: Organization
  role: CrmRole
}

export type { AgencyAccess, CrmAccess }
