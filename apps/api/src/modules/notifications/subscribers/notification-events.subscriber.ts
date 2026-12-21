import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { NEW_LEAD_WHATSAPP_EVENT, type NewLeadWhatsapp } from '@/modules/notifications/events/notification.events'
import { NewLeadWhatsappService } from '@/modules/notifications/services/new-lead-whatsapp.service'

@Injectable()
class NotificationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly newLeadWhatsapp: NewLeadWhatsappService,
  ) {}

  onModuleInit() {
    this.handlers.on<NewLeadWhatsapp>(NEW_LEAD_WHATSAPP_EVENT, (whatsapp) => this.newLeadWhatsapp.send(whatsapp))
  }
}

export { NotificationEventsSubscriber }
