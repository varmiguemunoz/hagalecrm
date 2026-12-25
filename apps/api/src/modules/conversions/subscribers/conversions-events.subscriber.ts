import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { MetaConversionEventRepository } from '@/modules/conversions/repositories/meta-conversion-event.repository'
import { MetaConversionsSettingsRepository } from '@/modules/conversions/repositories/meta-conversions-settings.repository'
import { MetaConversionSenderService } from '@/modules/conversions/services/meta-conversion-sender.service'
import { LEAD_EVENTS, type WonLead } from '@/modules/leads'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class ConversionsEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly sender: MetaConversionSenderService,
    private readonly records: MetaConversionEventRepository,
    private readonly settings: MetaConversionsSettingsRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<WonLead>(LEAD_EVENTS.won, (win) => this.sender.send(win))
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, async ({ crmId }) => {
      await this.records.deleteAllOfCrm(crmId)
      await this.settings.deleteAllOfCrm(crmId)
    })
  }
}

export { ConversionsEventsSubscriber }
