import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import { assertCanOnboard } from '@/modules/organizations/domain/onboarding'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface CreateAgencyCommand {
  userId: string
  name: string
}

export class CreateAgency {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ userId, name }: CreateAgencyCommand) {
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
}
