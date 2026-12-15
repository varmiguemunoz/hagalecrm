import { Inject, Injectable } from '@nestjs/common'
import { LAST_CONTEXT_REPOSITORY, type LastContextRepository } from '@/modules/workspaces/ports/last-context.repository'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { canOpenWorkspace, noWorkspaceAccessError } from '@/modules/workspaces/domain/workspace-access'
import type { WorkspaceRef } from '@/modules/workspaces/domain/workspace-ref'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class SaveLastContext {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(LAST_CONTEXT_REPOSITORY) private readonly lastContexts: LastContextRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(userId: string, workspace: WorkspaceRef) {
    return this.unitOfWork.run(async () => {
      const organization = await this.organizations.findById(workspace.id)
      const userMemberships = await this.memberships.listByUser(userId)

      const canOpen = organization !== null && canOpenWorkspace(workspace, organization, userMemberships)
      if (!canOpen) throw noWorkspaceAccessError()

      await this.lastContexts.save(userId, workspace)
    })
  }
}
