import type { CrmRole } from '@/modules/organizations/domain/membership'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { noWorkspaceAccessError, resolveCrmRole } from '@/modules/organizations/domain/workspace-access'

export interface CrmAccess {
  crm: Organization
  role: CrmRole
}

export class ResolveCrmAccess {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async execute(userId: string, crmId: string): Promise<CrmAccess> {
    const crm = await this.organizations.findById(crmId)
    if (!crm) throw noWorkspaceAccessError()

    const role = resolveCrmRole(crm, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { crm, role }
  }
}
