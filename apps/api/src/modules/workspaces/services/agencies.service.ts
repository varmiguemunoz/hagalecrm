import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { DomainError } from '@/core/errors/domain-error'
import { assertCanOnboard } from '@/modules/workspaces/helpers/onboarding.helper'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { Organization } from '@/modules/workspaces/types/organization.types'

interface CreateAgencyCommand {
  userId: string
  name: string
}

interface ConvertCrmToAgencyCommand {
  userId: string
  crm: Organization
  agencyName: string
}

@Injectable()
class AgenciesService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async create({ userId, name }: CreateAgencyCommand) {
    return this.unitOfWork.run(async () => {
      assertCanOnboard(await this.memberships.listByUser(userId))

      const agency = await this.organizations.create({ type: 'agency', name, status: 'active', parentAgencyId: null })
      await this.memberships.save({ userId, organizationId: agency.id, role: 'owner' })
      await this.auditLog.record({
        organizationId: agency.id,
        actorId: userId,
        action: 'agency.created',
        entityType: 'organization',
        entityId: agency.id,
        changes: { name },
      })

      return agency
    })
  }

  async convertCrm({ userId, crm, agencyName }: ConvertCrmToAgencyCommand) {
    return this.unitOfWork.run(async () => {
      if (crm.parentAgencyId)
        throw new DomainError('CONFLICT', 'A CRM that belongs to an agency cannot become one', { reason: 'crm_has_agency' })

      const agency = await this.organizations.create({ type: 'agency', name: agencyName, status: 'active', parentAgencyId: null })
      await this.memberships.save({ userId, organizationId: agency.id, role: 'owner' })
      await this.organizations.update(crm.id, { parentAgencyId: agency.id })
      await this.auditLog.record({
        organizationId: agency.id,
        actorId: userId,
        action: 'crm.converted_to_agency',
        entityType: 'organization',
        entityId: crm.id,
        changes: { agencyName },
      })

      return agency
    })
  }
}

export { AgenciesService, type ConvertCrmToAgencyCommand, type CreateAgencyCommand }
