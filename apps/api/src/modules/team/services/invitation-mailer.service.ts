import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EmailSender } from '@/core/email/email-sender'
import { invitationEmail } from '@/modules/team/helpers/invitation-email.helper'
import type { InvitationMessage } from '@/modules/team/types/invitation.types'

@Injectable()
class InvitationMailerService {
  constructor(private readonly emailSender: EmailSender) {}

  async send(message: InvitationMessage, idempotencyKey: string) {
    await this.emailSender.send(invitationEmail(message, env.FRONTEND_URL, idempotencyKey))
  }
}

export { InvitationMailerService }
