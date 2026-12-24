import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { ActivityRepository } from '@/modules/activities'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class LeadCrmEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly leads: LeadRepository,
    private readonly activities: ActivityRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, async ({ crmId }) => {
      await this.activities.deleteAllOfCrm(crmId)
      await this.leads.deleteAllOfCrm(crmId)
    })
  }
}

export { LeadCrmEventsSubscriber }
