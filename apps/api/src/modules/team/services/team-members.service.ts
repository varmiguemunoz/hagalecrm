import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { MembershipRepository, WorkspaceMembersRepository } from '@/modules/workspaces'
import { currentStatus } from '@/modules/team/helpers/invitation.helper'
import { assertKeepsAManager, assertRoleFitsOrganization, findMember } from '@/modules/team/helpers/team-rules.helper'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { TeamDirectoryService } from '@/modules/team/services/team-directory.service'
import type {
  ChangeMemberRoleCommand,
  RemoveMemberCommand,
  TeamInvitationView,
  TeamMemberView,
  TeamPerson,
} from '@/modules/team/types/team.types'

function unknownPerson(userId: string): TeamPerson {
  return { id: userId, name: null, email: null, imageUrl: null }
}

@Injectable()
class TeamMembersService {
  constructor(
    private readonly members: WorkspaceMembersRepository,
    private readonly memberships: MembershipRepository,
    private readonly invitations: InvitationRepository,
    private readonly directory: TeamDirectoryService,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async list(organizationId: string) {
    const memberships = await this.members.list(organizationId)
    const people = await this.directory.findPeople(memberships.map((membership) => membership.userId))
    const pending = await this.invitations.listPending(organizationId)
    const now = new Date()

    const members: TeamMemberView[] = memberships.map((membership) => ({
      membership,
      person: people.find((person) => person.id === membership.userId) ?? unknownPerson(membership.userId),
    }))
    const invitations: TeamInvitationView[] = pending.map((invitation) => ({
      invitation,
      isExpired: currentStatus(invitation, now) === 'expired',
    }))

    return { members, invitations }
  }

  async changeRole({ actorId, organization, userId, role }: ChangeMemberRoleCommand) {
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

  async remove({ actorId, organization, userId }: RemoveMemberCommand) {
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

export { TeamMembersService }
