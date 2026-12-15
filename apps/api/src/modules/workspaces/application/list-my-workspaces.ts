import { Inject, Injectable } from '@nestjs/common'
import { LAST_CONTEXT_REPOSITORY, type LastContextRepository } from '@/modules/workspaces/ports/last-context.repository'
import type { Membership, Role } from '@/modules/workspaces/domain/membership'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { canOpenWorkspace } from '@/modules/workspaces/domain/workspace-access'
import type { WorkspaceRef } from '@/modules/workspaces/domain/workspace-ref'

export interface MembershipWithOrganization {
  organization: Organization
  role: Role
}

export interface MyWorkspaces {
  memberships: MembershipWithOrganization[]
  lastContext: WorkspaceRef | null
}

@Injectable()
export class ListMyWorkspaces {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(LAST_CONTEXT_REPOSITORY) private readonly lastContexts: LastContextRepository,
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
