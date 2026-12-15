import { Inject, Injectable } from '@nestjs/common'
import {
  MEMBERSHIP_REPOSITORY,
  type MembershipRepository,
  ORGANIZATION_REPOSITORY,
  type OrganizationRepository,
} from '@/modules/workspaces'
import { assertCanBeAccepted, assertInvitedEmail, type Invitation } from '@/modules/team/domain/invitation'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/ports/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory } from '@/modules/team/ports/team-directory'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class AcceptInvitation {
  constructor(
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(INVITATION_TOKENS) private readonly tokens: InvitationTokens,
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepository,
    @Inject(TEAM_DIRECTORY) private readonly directory: TeamDirectory,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(userId: string, token: string) {
    return this.unitOfWork.run(async () => {
      const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
      const organization = invitation ? await this.organizations.findById(invitation.organizationId) : null
      if (!invitation || !organization) throw new DomainError('NOT_FOUND', 'Invitation not found')

      if (invitation.status === 'accepted') return this.alreadyAccepted(invitation, userId, organization.type)
      assertCanBeAccepted(invitation, new Date())
      assertInvitedEmail(invitation, (await this.directory.findSignedInPerson(userId)).email)

      await this.memberships.save({ userId, organizationId: organization.id, role: invitation.role })
      await this.invitations.markAccepted(invitation.id, userId)
      await this.auditLog.record({
        organizationId: organization.id,
        actorId: userId,
        action: 'team.invitation_accepted',
        entityType: 'invitation',
        entityId: invitation.id,
        changes: { role: invitation.role },
      })

      return { kind: organization.type, id: organization.id }
    })
  }

  private alreadyAccepted(invitation: Invitation, userId: string, kind: 'agency' | 'crm') {
    if (invitation.acceptedBy !== userId)
      throw new DomainError('CONFLICT', 'This invitation was already used', { reason: 'invitation_used' })
    return { kind, id: invitation.organizationId }
  }
}
