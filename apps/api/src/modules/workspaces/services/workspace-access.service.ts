import { Injectable } from '@nestjs/common'
import { noWorkspaceAccessError } from '@/modules/workspaces/errors/workspace-access.errors'
import { resolveAgencyRole, resolveCrmRole } from '@/modules/workspaces/helpers/workspace-access.helper'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { AgencyAccess, CrmAccess } from '@/modules/workspaces/types/workspace-access.types'

@Injectable()
class WorkspaceAccessService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
  ) {}

  async resolveAgency(userId: string, agencyId: string): Promise<AgencyAccess> {
    const agency = await this.organizations.findById(agencyId)
    if (!agency) throw noWorkspaceAccessError()

    const role = resolveAgencyRole(agency, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { agency, role }
  }

  async resolveCrm(userId: string, crmId: string): Promise<CrmAccess> {
    const crm = await this.organizations.findById(crmId)
    if (!crm) throw noWorkspaceAccessError()

    const role = resolveCrmRole(crm, await this.memberships.listByUser(userId))
    if (!role) throw noWorkspaceAccessError()

    return { crm, role }
  }
}

export { WorkspaceAccessService }
