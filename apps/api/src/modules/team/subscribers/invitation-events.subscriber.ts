import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { INVITATION_SENT_EVENT } from '@/modules/team/events/invitation.events'
import { InvitationDeliveryService } from '@/modules/team/services/invitation-delivery.service'
import type { InvitationMessage } from '@/modules/team/types/invitation.types'

@Injectable()
class InvitationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly delivery: InvitationDeliveryService,
  ) {}

  onModuleInit() {
    this.handlers.on<InvitationMessage>(INVITATION_SENT_EVENT, (message, eventId) =>
      this.delivery.deliver(message, `invitation-${eventId}`),
    )
  }
}

export { InvitationEventsSubscriber }
