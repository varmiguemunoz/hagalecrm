import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { noWorkspaceAccessError } from '@/modules/workspaces/errors/workspace-access.errors'
import { canOpenWorkspace } from '@/modules/workspaces/helpers/workspace-access.helper'
import { LastContextRepository } from '@/modules/workspaces/repositories/last-context.repository'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { Membership } from '@/modules/workspaces/types/membership.types'
import type { MyWorkspaces } from '@/modules/workspaces/types/my-workspaces.types'
import type { Organization } from '@/modules/workspaces/types/organization.types'
import type { WorkspaceRef } from '@/modules/workspaces/types/workspace-ref.types'

@Injectable()
class MyWorkspacesService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly lastContexts: LastContextRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async list(userId: string): Promise<MyWorkspaces> {
    const userMemberships = await this.memberships.listByUser(userId)
    const organizations = await this.organizations.findByIds(userMemberships.map((membership) => membership.organizationId))

    return {
      memberships: pairWithOrganizations(userMemberships, organizations),
      lastContext: await this.findOpenableLastContext(userId, userMemberships),
    }
  }

  async saveLastContext(userId: string, workspace: WorkspaceRef) {
    return this.unitOfWork.run(async () => {
      const organization = await this.organizations.findById(workspace.id)
      const userMemberships = await this.memberships.listByUser(userId)

      const canOpen = organization !== null && canOpenWorkspace(workspace, organization, userMemberships)
      if (!canOpen) throw noWorkspaceAccessError()

      await this.lastContexts.save(userId, workspace)
    })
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

export { MyWorkspacesService }
