import type { Role } from '@/modules/organizations/domain/membership'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import { type InvitationLanguage, invitationExpiry, normalizeEmail } from '@/modules/team/domain/invitation'
import type { InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import type { InvitationTokens } from '@/modules/team/domain/invitation-token'
import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'
import type { TeamDirectory } from '@/modules/team/domain/team-directory'
import { assertRoleFitsOrganization } from '@/modules/team/domain/team-rules'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface InviteMemberCommand {
  actorId: string
  organization: Organization
  email: string
  role: Role
  language: InvitationLanguage
}

export interface InviteMemberPorts {
  members: WorkspaceMembers
  invitations: InvitationRepository
  tokens: InvitationTokens
  notifier: InvitationNotifier
  directory: TeamDirectory
  auditLog: AuditLog
  unitOfWork: UnitOfWork
}

export class InviteMember {
  constructor(private readonly ports: InviteMemberPorts) {}

  async execute({ actorId, organization, role, language, ...command }: InviteMemberCommand) {
    return this.ports.unitOfWork.run(async () => {
      const email = normalizeEmail(command.email)
      assertRoleFitsOrganization(role, organization)
      await this.assertIsNotMember(organization.id, email)
      await this.revokePreviousInvitations(organization.id, email)

      const { token, tokenHash } = this.ports.tokens.create()
      const invitation = await this.ports.invitations.create({
        organizationId: organization.id,
        email,
        role,
        tokenHash,
        invitedBy: actorId,
        language,
        expiresAt: invitationExpiry(new Date()),
      })

      const [inviter] = await this.ports.directory.findPeople([actorId])
      await this.ports.notifier.notify({
        email,
        token,
        organizationName: organization.name,
        organizationType: organization.type,
        role,
        inviterName: inviter?.name ?? null,
        language,
      })
      await this.ports.auditLog.record({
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
    const members = await this.ports.members.list(organizationId)
    const people = await this.ports.directory.findPeople(members.map((member) => member.userId))
    const isMember = people.some((person) => person.email !== null && normalizeEmail(person.email) === email)
    if (isMember) throw new DomainError('CONFLICT', 'This person is already part of the team', { reason: 'already_member' })
  }

  private async revokePreviousInvitations(organizationId: string, email: string) {
    const pending = await this.ports.invitations.listPending(organizationId)
    const previous = pending.filter((invitation) => invitation.email === email)
    for (const invitation of previous) await this.ports.invitations.revoke(invitation.id)
  }
}
