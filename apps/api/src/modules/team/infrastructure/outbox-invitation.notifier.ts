import type { InvitationMessage, InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import type { OutboxHandlers } from '@/shared/application/outbox-processor'
import type { EventOutbox } from '@/shared/domain/event-outbox'
import type { InvitationMailer } from './invitation.mailer'

export const INVITATION_SENT_EVENT = 'invitation.sent'

export class OutboxInvitationNotifier implements InvitationNotifier {
  constructor(private readonly outbox: EventOutbox) {}

  notify(message: InvitationMessage) {
    return this.outbox.add(INVITATION_SENT_EVENT, message)
  }
}

export function handleInvitationEvents(handlers: OutboxHandlers, mailer: InvitationMailer) {
  handlers.on<InvitationMessage>(INVITATION_SENT_EVENT, (message, eventId) => mailer.send(message, `invitation-${eventId}`))
}
