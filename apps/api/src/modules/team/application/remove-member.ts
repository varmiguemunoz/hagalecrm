import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import { assertKeepsAManager, findMember } from '@/modules/team/domain/team-rules'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface RemoveMemberCommand {
  actorId: string
  organization: Organization
  userId: string
}

export class RemoveMember {
  constructor(
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, organization, userId }: RemoveMemberCommand) {
    return this.unitOfWork.run(async () => {
      const members = await this.memberships.listByOrganization(organization.id)
      const member = findMember(members, userId)
      assertKeepsAManager(organization, members, userId, null)

      await this.memberships.remove(userId, organization.id)
      await this.auditLog.record({
        organizationId: organization.id,
        actorId,
        action: 'team.member_removed',
        entityType: 'membership',
        entityId: userId,
        changes: { role: member.role },
      })
    })
  }
}
