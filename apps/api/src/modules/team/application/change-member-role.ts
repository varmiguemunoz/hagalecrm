import type { Role } from '@/modules/organizations/domain/membership'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import { assertKeepsAManager, assertRoleFitsOrganization, findMember } from '@/modules/team/domain/team-rules'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface ChangeMemberRoleCommand {
  actorId: string
  organization: Organization
  userId: string
  role: Role
}

export class ChangeMemberRole {
  constructor(
    private readonly memberships: MembershipRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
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
