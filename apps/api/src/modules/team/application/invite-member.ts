import { Inject, Injectable } from '@nestjs/common'
import { type Role, type Organization, WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/workspaces'
import { type InvitationLanguage, invitationExpiry, normalizeEmail } from '@/modules/team/domain/invitation'
import { INVITATION_NOTIFIER, type InvitationNotifier } from '@/modules/team/ports/invitation-notifier'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/ports/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory } from '@/modules/team/ports/team-directory'
import { assertRoleFitsOrganization } from '@/modules/team/domain/team-rules'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface InviteMemberCommand {
  actorId: string
  organization: Organization
  email: string
  role: Role
  language: InvitationLanguage
}

@Injectable()
export class InviteMember {
  constructor(
    @Inject(WORKSPACE_MEMBERS) private readonly members: WorkspaceMembers,
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(INVITATION_TOKENS) private readonly tokens: InvitationTokens,
    @Inject(INVITATION_NOTIFIER) private readonly notifier: InvitationNotifier,
    @Inject(TEAM_DIRECTORY) private readonly directory: TeamDirectory,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, organization, role, language, ...command }: InviteMemberCommand) {
    return this.unitOfWork.run(async () => {
      const email = normalizeEmail(command.email)
      assertRoleFitsOrganization(role, organization)
      await this.assertIsNotMember(organization.id, email)
      await this.revokePreviousInvitations(organization.id, email)

      const { token, tokenHash } = this.tokens.create()
      const invitation = await this.invitations.create({
        organizationId: organization.id,
        email,
        role,
        tokenHash,
        invitedBy: actorId,
        language,
        expiresAt: invitationExpiry(new Date()),
      })

      const [inviter] = await this.directory.findPeople([actorId])
      await this.notifier.notify({
        email,
        token,
        organizationName: organization.name,
        organizationType: organization.type,
        role,
        inviterName: inviter?.name ?? null,
        language,
      })
      await this.auditLog.record({
        organizationId: organization.id,
        actorId,
        action: 'team.member_invited',
        entityType: 'invitation',
        entityId: invitation.id,
        changes: { email, role },
      })

      return invitation
    })
  }

  private async assertIsNotMember(organizationId: string, email: string) {
    const members = await this.members.list(organizationId)
    const people = await this.directory.findPeople(members.map((member) => member.userId))
    const isMember = people.some((person) => person.email !== null && normalizeEmail(person.email) === email)
    if (isMember) throw new DomainError('CONFLICT', 'This person is already part of the team', { reason: 'already_member' })
  }

  private async revokePreviousInvitations(organizationId: string, email: string) {
    const pending = await this.invitations.listPending(organizationId)
    const previous = pending.filter((invitation) => invitation.email === email)
    for (const invitation of previous) await this.invitations.revoke(invitation.id)
  }
}
