import { Inject, Injectable } from '@nestjs/common'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface ConvertCrmToAgencyCommand {
  userId: string
  crm: Organization
  agencyName: string
}

@Injectable()
export class ConvertCrmToAgency {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ userId, crm, agencyName }: ConvertCrmToAgencyCommand) {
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
