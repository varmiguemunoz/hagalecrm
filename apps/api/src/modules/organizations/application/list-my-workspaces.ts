import type { LastContextRepository } from '@/modules/organizations/domain/last-context.repository'
import type { Membership, Role } from '@/modules/organizations/domain/membership'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { canOpenWorkspace } from '@/modules/organizations/domain/workspace-access'
import type { WorkspaceRef } from '@/modules/organizations/domain/workspace-ref'

export interface MembershipWithOrganization {
  organization: Organization
  role: Role
}

export interface MyWorkspaces {
  memberships: MembershipWithOrganization[]
  lastContext: WorkspaceRef | null
}

export class ListMyWorkspaces {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly lastContexts: LastContextRepository,
  ) {}

  async execute(userId: string): Promise<MyWorkspaces> {
    const userMemberships = await this.memberships.listByUser(userId)
    const organizations = await this.organizations.findByIds(userMemberships.map((membership) => membership.organizationId))

    return {
      memberships: pairWithOrganizations(userMemberships, organizations),
      lastContext: await this.findOpenableLastContext(userId, userMemberships),
    }
  }

  private async findOpenableLastContext(userId: string, userMemberships: Membership[]) {
    const lastContext = await this.lastContexts.find(userId)
    if (!lastContext) return null

    const organization = await this.organizations.findById(lastContext.id)
    if (!organization) return null

    return canOpenWorkspace(lastContext, organization, userMemberships) ? lastContext : null
  }
}

function pairWithOrganizations(userMemberships: Membership[], organizations: Organization[]) {
  return userMemberships.flatMap((membership) => {
    const organization = organizations.find((candidate) => candidate.id === membership.organizationId)
    return organization ? [{ organization, role: membership.role }] : []
  })
}
