import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { StageRepository } from '@/modules/pipelines/repositories/stage.repository'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class PipelineCrmEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly stages: StageRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, ({ crmId }) => this.stages.deleteAllOfCrm(crmId))
  }
}

export { PipelineCrmEventsSubscriber }
