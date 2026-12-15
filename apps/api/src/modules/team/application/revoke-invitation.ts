import { Inject, Injectable } from '@nestjs/common'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface RevokeInvitationCommand {
  actorId: string
  organizationId: string
  invitationId: string
}

@Injectable()
export class RevokeInvitation {
  constructor(
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
