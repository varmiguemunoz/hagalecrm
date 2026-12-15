import { Inject, Injectable } from '@nestjs/common'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { membersWithAccess } from '@/modules/workspaces/domain/workspace-member'
import { type WorkspaceMembers } from '@/modules/workspaces/ports/workspace-members'

@Injectable()
export class MembershipWorkspaceMembers implements WorkspaceMembers {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
  ) {}

  async list(organizationId: string) {
    const organization = await this.organizations.findById(organizationId)
    const direct = await this.memberships.listByOrganization(organizationId)
    const agencyId = organization?.parentAgencyId
    const fromAgency = agencyId ? await this.memberships.listByOrganization(agencyId) : []
    return membersWithAccess(direct, fromAgency)
  }
}
