import { Inject, Injectable } from '@nestjs/common'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository, type Organization } from '@/modules/workspaces'
import { assertKeepsAManager, findMember } from '@/modules/team/domain/team-rules'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface RemoveMemberCommand {
  actorId: string
  organization: Organization
  userId: string
}

@Injectable()
export class RemoveMember {
  constructor(
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
