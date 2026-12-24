import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { DashboardLayoutRepository } from '@/modules/dashboards/repositories/dashboard-layout.repository'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class DashboardCrmEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly layouts: DashboardLayoutRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, ({ crmId }) => this.layouts.delete(crmId))
  }
}

export { DashboardCrmEventsSubscriber }
