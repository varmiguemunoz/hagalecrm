import { Inject, Injectable } from '@nestjs/common'
import type { InvitationMessage, InvitationNotifier } from '@/modules/team/ports/invitation-notifier'
import { EVENT_OUTBOX, type EventOutbox } from '@/core/events/event-outbox'
import { INVITATION_SENT_EVENT } from '@/modules/team/ports/invitation-events'

@Injectable()
export class OutboxInvitationNotifier implements InvitationNotifier {
  constructor(@Inject(EVENT_OUTBOX) private readonly outbox: EventOutbox) {}

  notify(message: InvitationMessage) {
    return this.outbox.add(INVITATION_SENT_EVENT, message)
  }
}
