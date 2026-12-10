import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { assertCanBeAccepted, assertInvitedEmail, type Invitation } from '@/modules/team/domain/invitation'
import type { InvitationTokens } from '@/modules/team/domain/invitation-token'
import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'
import type { TeamDirectory } from '@/modules/team/domain/team-directory'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface AcceptInvitationPorts {
  invitations: InvitationRepository
  tokens: InvitationTokens
  organizations: OrganizationRepository
  memberships: MembershipRepository
  directory: TeamDirectory
  auditLog: AuditLog
  unitOfWork: UnitOfWork
}

export class AcceptInvitation {
  constructor(private readonly ports: AcceptInvitationPorts) {}

  async execute(userId: string, token: string) {
    return this.ports.unitOfWork.run(async () => {
      const invitation = await this.ports.invitations.findByTokenHash(this.ports.tokens.hash(token))
      const organization = invitation ? await this.ports.organizations.findById(invitation.organizationId) : null
      if (!invitation || !organization) throw new DomainError('NOT_FOUND', 'Invitation not found')

      if (invitation.status === 'accepted') return this.alreadyAccepted(invitation, userId, organization.type)
      assertCanBeAccepted(invitation, new Date())
      assertInvitedEmail(invitation, (await this.ports.directory.findSignedInPerson(userId)).email)

      await this.ports.memberships.save({ userId, organizationId: organization.id, role: invitation.role })
      await this.ports.invitations.markAccepted(invitation.id, userId)
      await this.ports.auditLog.record({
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
