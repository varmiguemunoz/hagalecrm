import { Injectable } from '@nestjs/common'
import { membersWithAccess } from '@/modules/workspaces/helpers/workspace-member.helper'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'

@Injectable()
class WorkspaceMembersRepository {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async list(organizationId: string) {
    const organization = await this.organizations.findById(organizationId)
    const direct = await this.memberships.listByOrganization(organizationId)
    const agencyId = organization?.parentAgencyId
    const fromAgency = agencyId ? await this.memberships.listByOrganization(agencyId) : []
    return membersWithAccess(direct, fromAgency)
  }
}

export { WorkspaceMembersRepository }
