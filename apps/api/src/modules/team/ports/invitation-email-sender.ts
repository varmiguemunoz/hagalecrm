import type { InvitationMessage } from '@/modules/team/ports/invitation-notifier'

export const INVITATION_EMAIL_SENDER = Symbol('InvitationEmailSender')

export interface InvitationEmailSender {
  send(message: InvitationMessage, idempotencyKey: string): Promise<void>
}
