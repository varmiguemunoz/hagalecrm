import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { DomainError } from '@/core/errors/domain-error'
import { EventOutbox } from '@/core/events/event-outbox'
import { WorkspaceMembersRepository } from '@/modules/workspaces'
import { INVITATION_SENT_EVENT } from '@/modules/team/events/invitation.events'
import { invitationExpiry, normalizeEmail } from '@/modules/team/helpers/invitation.helper'
import { assertRoleFitsOrganization } from '@/modules/team/helpers/team-rules.helper'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { InvitationFailureReporterService } from '@/modules/team/services/invitation-failure-reporter.service'
import { InvitationTokensService } from '@/modules/team/services/invitation-tokens.service'
import { TeamDirectoryService } from '@/modules/team/services/team-directory.service'
import type {
  InvitationMessage,
  InvitationOutcome,
  InviteMemberCommand,
  InviteMembersCommand,
  RevokeInvitationCommand,
} from '@/modules/team/types/invitation.types'

const isAlreadyMember = (error: unknown) => error instanceof DomainError && error.details.reason === 'already_member'

@Injectable()
class InvitationsService {
  constructor(
    private readonly members: WorkspaceMembersRepository,
    private readonly invitations: InvitationRepository,
    private readonly tokens: InvitationTokensService,
    private readonly outbox: EventOutbox,
    private readonly directory: TeamDirectoryService,
    private readonly failureReporter: InvitationFailureReporterService,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async invite({ actorId, organization, role, language, ...command }: InviteMemberCommand) {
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
      const message: InvitationMessage = {
        organizationId: organization.id,
        email,
        token,
        organizationName: organization.name,
        organizationType: organization.type,
        role,
        inviterName: inviter?.name ?? null,
        language,
      }
      await this.outbox.add(INVITATION_SENT_EVENT, message)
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

  async inviteMany({ actorId, organization, invitations, language }: InviteMembersCommand) {
    for (const { role } of invitations) assertRoleFitsOrganization(role, organization)

    const results: { email: string; outcome: InvitationOutcome }[] = []
    for (const { email, role } of invitations) {
      results.push({ email, outcome: await this.inviteOne({ actorId, organization, email, role, language }) })
    }
    return results
  }

  async revoke({ actorId, organizationId, invitationId }: RevokeInvitationCommand) {
    return this.unitOfWork.run(async () => {
      const invitation = await this.invitations.findById(invitationId)
      const isPendingHere = invitation?.organizationId === organizationId && invitation.status === 'pending'
      if (!isPendingHere) throw new DomainError('NOT_FOUND', 'Invitation not found')

      await this.invitations.revoke(invitationId)
      await this.auditLog.record({
        organizationId,
        actorId,
        action: 'team.invitation_revoked',
        entityType: 'invitation',
        entityId: invitationId,
        changes: null,
      })
    })
  }

  private async inviteOne(command: InviteMemberCommand) {
    try {
      await this.invite(command)
      return 'sent' as const
    } catch (error) {
      if (isAlreadyMember(error)) return 'already_member' as const
      this.failureReporter.report(command.email, error)
      return 'failed' as const
    }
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

export { InvitationsService }
