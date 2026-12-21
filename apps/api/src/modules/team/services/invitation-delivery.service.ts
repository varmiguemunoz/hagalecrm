import { Inject, Injectable } from '@nestjs/common'
import { CLOCK, type Clock } from '@/core/time/clock'
import { currentStatus } from '@/modules/team/helpers/invitation.helper'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { InvitationMailerService } from '@/modules/team/services/invitation-mailer.service'
import { InvitationTokensService } from '@/modules/team/services/invitation-tokens.service'
import type { InvitationMessage } from '@/modules/team/types/invitation.types'

@Injectable()
class InvitationDeliveryService {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly tokens: InvitationTokensService,
    private readonly mailer: InvitationMailerService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async deliver(message: InvitationMessage, idempotencyKey: string) {
    if (!(await this.isStillPending(message.token))) return
    await this.mailer.send(message, idempotencyKey)
  }

  private async isStillPending(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
    return invitation !== null && currentStatus(invitation, this.clock()) === 'pending'
  }
}

export { InvitationDeliveryService }
