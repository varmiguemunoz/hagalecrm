import { Inject, Injectable } from '@nestjs/common'
import { type Role, MEMBERSHIP_REPOSITORY, type MembershipRepository, type Organization } from '@/modules/workspaces'
import { assertKeepsAManager, assertRoleFitsOrganization, findMember } from '@/modules/team/domain/team-rules'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface ChangeMemberRoleCommand {
  actorId: string
  organization: Organization
  userId: string
  role: Role
}

@Injectable()
export class ChangeMemberRole {
  constructor(
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, organization, userId, role }: ChangeMemberRoleCommand) {
    return this.unitOfWork.run(async () => {
      assertRoleFitsOrganization(role, organization)
      const members = await this.memberships.listByOrganization(organization.id)
      const member = findMember(members, userId)
      assertKeepsAManager(organization, members, userId, role)

      await this.memberships.save({ userId, organizationId: organization.id, role })
      await this.auditLog.record({
        organizationId: organization.id,
        actorId,
        action: 'team.role_changed',
        entityType: 'membership',
        entityId: userId,
        changes: { from: member.role, to: role },
      })
    })
  }
}
