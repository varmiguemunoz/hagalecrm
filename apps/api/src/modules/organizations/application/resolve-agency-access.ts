import type { AgencyRole } from '@/modules/organizations/domain/membership'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { noWorkspaceAccessError, resolveAgencyRole } from '@/modules/organizations/domain/workspace-access'

export interface AgencyAccess {
  agency: Organization
  role: AgencyRole
}

export class ResolveAgencyAccess {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async execute(userId: string, agencyId: string): Promise<AgencyAccess> {
    const agency = await this.organizations.findById(agencyId)
    if (!agency) throw noWorkspaceAccessError()

    const role = resolveAgencyRole(agency, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { agency, role }
  }
}
