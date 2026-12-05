import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { membersWithAccess, type WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'

export class MembershipWorkspaceMembers implements WorkspaceMembers {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async list(organizationId: string) {
    const [organization, direct] = await Promise.all([
      this.organizations.findById(organizationId),
      this.memberships.listByOrganization(organizationId),
    ])
    const agencyId = organization?.parentAgencyId
    const fromAgency = agencyId ? await this.memberships.listByOrganization(agencyId) : []
    return membersWithAccess(direct, fromAgency)
  }
}
