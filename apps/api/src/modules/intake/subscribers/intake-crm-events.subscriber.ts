import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class IntakeCrmEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly intakeEvents: IntakeEventRepository,
    private readonly integrations: IntegrationRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, async ({ crmId }) => {
      await this.intakeEvents.deleteAllOfCrm(crmId)
      await this.integrations.deleteAllOfCrm(crmId)
    })
  }
}

export { IntakeCrmEventsSubscriber }
