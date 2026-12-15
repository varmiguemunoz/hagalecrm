import { Inject, Injectable } from '@nestjs/common'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import { assertCanOnboard } from '@/modules/workspaces/domain/onboarding'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface CreateStandaloneCrmCommand {
  userId: string
  name: string
}

@Injectable()
export class CreateStandaloneCrm {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
