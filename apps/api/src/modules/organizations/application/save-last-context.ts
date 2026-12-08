import type { LastContextRepository } from '@/modules/organizations/domain/last-context.repository'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { canOpenWorkspace, noWorkspaceAccessError } from '@/modules/organizations/domain/workspace-access'
import type { WorkspaceRef } from '@/modules/organizations/domain/workspace-ref'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export class SaveLastContext {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly lastContexts: LastContextRepository,
    private readonly unitOfWork: UnitOfWork,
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
