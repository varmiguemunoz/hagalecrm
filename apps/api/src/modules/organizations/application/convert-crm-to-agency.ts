import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface ConvertCrmToAgencyCommand {
  userId: string
  crm: Organization
  agencyName: string
}

export class ConvertCrmToAgency {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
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
