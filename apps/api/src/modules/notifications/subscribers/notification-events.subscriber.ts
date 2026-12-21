import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { type DeletedLead, LEAD_EVENTS } from '@/modules/leads'
import { NEW_LEAD_WHATSAPP_EVENT, type NewLeadWhatsapp } from '@/modules/notifications/events/notification.events'
import { leadLink } from '@/modules/notifications/helpers/notification-link.helper'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { NewLeadWhatsappService } from '@/modules/notifications/services/new-lead-whatsapp.service'

@Injectable()
class NotificationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly newLeadWhatsapp: NewLeadWhatsappService,
    private readonly notifications: NotificationRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<NewLeadWhatsapp>(NEW_LEAD_WHATSAPP_EVENT, (whatsapp) => this.newLeadWhatsapp.send(whatsapp))
    this.handlers.on<DeletedLead>(LEAD_EVENTS.deleted, ({ crmId, leadId }) =>
      this.notifications.deleteAllWithLink(crmId, leadLink(crmId, leadId)),
    )
  }
}

export { NotificationEventsSubscriber }
