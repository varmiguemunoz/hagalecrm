import { currentStatus } from '@/modules/team/domain/invitation'
import type { InvitationEmailSender, InvitationMessage } from '@/modules/team/domain/invitation-notifier'
import type { InvitationTokens } from '@/modules/team/domain/invitation-token'
import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'

export class SendInvitationEmail {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly tokens: InvitationTokens,
    private readonly emailSender: InvitationEmailSender,
    private readonly clock: () => Date = () => new Date(),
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
