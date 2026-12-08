import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface RevokeInvitationCommand {
  actorId: string
  organizationId: string
  invitationId: string
}

export class RevokeInvitation {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, organizationId, invitationId }: RevokeInvitationCommand) {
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
}
