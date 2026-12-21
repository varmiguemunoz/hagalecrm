import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { DomainError } from '@/core/errors/domain-error'
import { MembershipRepository, OrganizationRepository } from '@/modules/workspaces'
import { assertCanBeAccepted, assertInvitedEmail, currentStatus } from '@/modules/team/helpers/invitation.helper'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { InvitationTokensService } from '@/modules/team/services/invitation-tokens.service'
import { TeamDirectoryService } from '@/modules/team/services/team-directory.service'
import type { Invitation } from '@/modules/team/types/invitation.types'

@Injectable()
class InvitationAcceptanceService {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly tokens: InvitationTokensService,
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly directory: TeamDirectoryService,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async preview(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
    const organization = invitation ? await this.organizations.findById(invitation.organizationId) : null
    if (!invitation || !organization) throw new DomainError('NOT_FOUND', 'Invitation not found')

    const [inviter] = await this.directory.findPeople([invitation.invitedBy])
    return { invitation, organization, inviterName: inviter?.name ?? null, status: currentStatus(invitation, new Date()) }
  }

  async accept(userId: string, token: string) {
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

export { InvitationAcceptanceService }
