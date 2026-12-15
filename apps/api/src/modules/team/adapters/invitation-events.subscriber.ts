import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { SendInvitationEmail } from '@/modules/team/application/send-invitation-email'
import { INVITATION_SENT_EVENT } from '@/modules/team/ports/invitation-events'
import type { InvitationMessage } from '@/modules/team/ports/invitation-notifier'

@Injectable()
export class InvitationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly sendEmail: SendInvitationEmail,
  ) {}

  onModuleInit() {
    this.handlers.on<InvitationMessage>(INVITATION_SENT_EVENT, (message, eventId) =>
      this.sendEmail.execute(message, `invitation-${eventId}`),
    )
  }
}
