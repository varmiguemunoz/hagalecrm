import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { type DeletedLead, LEAD_EVENTS } from '@/modules/leads'

@Injectable()
class IntakeLeadEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly intakeEvents: IntakeEventRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedLead>(LEAD_EVENTS.deleted, ({ crmId, leadId }) => this.intakeEvents.deleteAllOfLead(crmId, leadId))
  }
}

export { IntakeLeadEventsSubscriber }
