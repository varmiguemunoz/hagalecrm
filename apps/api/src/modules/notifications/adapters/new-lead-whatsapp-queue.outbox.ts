import { Inject, Injectable } from '@nestjs/common'
import { EVENT_OUTBOX, type EventOutbox } from '@/core/events/event-outbox'
import {
  NEW_LEAD_WHATSAPP_EVENT,
  type NewLeadWhatsapp,
  type NewLeadWhatsappQueue,
} from '@/modules/notifications/ports/new-lead-whatsapp-queue'

@Injectable()
export class OutboxNewLeadWhatsappQueue implements NewLeadWhatsappQueue {
  constructor(@Inject(EVENT_OUTBOX) private readonly outbox: EventOutbox) {}

  add(whatsapp: NewLeadWhatsapp) {
    return this.outbox.add(NEW_LEAD_WHATSAPP_EVENT, whatsapp)
  }
}
