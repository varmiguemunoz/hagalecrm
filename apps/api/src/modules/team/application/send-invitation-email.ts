import { Inject, Injectable } from '@nestjs/common'
import { CLOCK, type Clock } from '@/core/time/clock'
import { currentStatus } from '@/modules/team/domain/invitation'
import type { InvitationMessage } from '@/modules/team/ports/invitation-notifier'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/ports/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { INVITATION_EMAIL_SENDER, type InvitationEmailSender } from '@/modules/team/ports/invitation-email-sender'

@Injectable()
export class SendInvitationEmail {
  constructor(
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(INVITATION_TOKENS) private readonly tokens: InvitationTokens,
    @Inject(INVITATION_EMAIL_SENDER) private readonly emailSender: InvitationEmailSender,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(message: InvitationMessage, idempotencyKey: string) {
    if (!(await this.isStillPending(message.token))) return
    await this.emailSender.send(message, idempotencyKey)
  }

  private async isStillPending(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
    return invitation !== null && currentStatus(invitation, this.clock()) === 'pending'
  }
}
