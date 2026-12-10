import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import { assertCanOnboard } from '@/modules/organizations/domain/onboarding'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface CreateStandaloneCrmCommand {
  userId: string
  name: string
}

export class CreateStandaloneCrm {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ userId, name }: CreateStandaloneCrmCommand) {
    return this.unitOfWork.run(async () => {
      assertCanOnboard(await this.memberships.listByUser(userId))

      const crm = await this.organizations.create({ type: 'crm', name, status: 'active', parentAgencyId: null })
      await this.memberships.save({ userId, organizationId: crm.id, role: 'admin' })
      await this.auditLog.record({
        organizationId: crm.id,
        actorId: userId,
        action: 'crm.created',
        entityType: 'organization',
        entityId: crm.id,
        changes: { name },
      })

      return crm
    })
  }
}
