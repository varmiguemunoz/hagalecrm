import type { InvitationMessage, InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import type { OutboxHandlers } from '@/shared/application/outbox-processor'
import type { EventOutbox } from '@/shared/domain/event-outbox'
import type { SendInvitationEmail } from '@/modules/team/application/send-invitation-email'

export const INVITATION_SENT_EVENT = 'invitation.sent'

export class OutboxInvitationNotifier implements InvitationNotifier {
  constructor(private readonly outbox: EventOutbox) {}

  notify(message: InvitationMessage) {
    return this.outbox.add(INVITATION_SENT_EVENT, message)
  }
}

export function handleInvitationEvents(handlers: OutboxHandlers, sendEmail: SendInvitationEmail) {
  handlers.on<InvitationMessage>(INVITATION_SENT_EVENT, (message, eventId) => sendEmail.execute(message, `invitation-${eventId}`))
}
