import { Inject, Injectable } from '@nestjs/common'
import type { AgencyRole } from '@/modules/workspaces/domain/membership'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { noWorkspaceAccessError, resolveAgencyRole } from '@/modules/workspaces/domain/workspace-access'

export interface AgencyAccess {
  agency: Organization
  role: AgencyRole
}

@Injectable()
export class ResolveAgencyAccess {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
  ) {}

  async execute(userId: string, agencyId: string): Promise<AgencyAccess> {
    const agency = await this.organizations.findById(agencyId)
    if (!agency) throw noWorkspaceAccessError()

    const role = resolveAgencyRole(agency, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { agency, role }
  }
}
