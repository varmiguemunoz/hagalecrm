import { Inject, Injectable } from '@nestjs/common'
import type { CrmRole } from '@/modules/workspaces/domain/membership'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { noWorkspaceAccessError, resolveCrmRole } from '@/modules/workspaces/domain/workspace-access'

export interface CrmAccess {
  crm: Organization
  role: CrmRole
}

@Injectable()
export class ResolveCrmAccess {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
  ) {}

  async execute(userId: string, crmId: string): Promise<CrmAccess> {
    const crm = await this.organizations.findById(crmId)
    if (!crm) throw noWorkspaceAccessError()

    const role = resolveCrmRole(crm, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { crm, role }
  }
}
