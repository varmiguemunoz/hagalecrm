import { Inject, Injectable } from '@nestjs/common'
import { EVENT_OUTBOX, type EventOutbox } from '@/core/events/event-outbox'
import { LEAD_EVENTS, type LeadOwnerChange } from '@/modules/leads/ports/lead-events'
import type { LeadNotice, LeadNotifier } from '@/modules/leads/ports/lead-notifier'

@Injectable()
export class OutboxLeadNotifier implements LeadNotifier {
  constructor(@Inject(EVENT_OUTBOX) private readonly outbox: EventOutbox) {}

  leadCreated(notice: LeadNotice) {
    return this.outbox.add(LEAD_EVENTS.created, notice)
  }

  ownerChanged(notice: LeadNotice, ownerId: string) {
    const change: LeadOwnerChange = { ...notice, ownerId }
    return this.outbox.add(LEAD_EVENTS.ownerChanged, change)
  }
}
