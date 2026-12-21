import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { TASK_EVENTS, type TaskNotice } from '@/modules/activities'
import { LEAD_EVENTS, type LeadOwnerChange, type LeadNotice } from '@/modules/leads'
import { NEW_LEAD_WHATSAPP_EVENT, type NewLeadWhatsapp } from '@/modules/notifications/events/notification.events'
import { NewLeadWhatsappService } from '@/modules/notifications/services/new-lead-whatsapp.service'
import { NotificationEventsService } from '@/modules/notifications/services/notification-events.service'

@Injectable()
class NotificationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly events: NotificationEventsService,
    private readonly newLeadWhatsapp: NewLeadWhatsappService,
  ) {}

  onModuleInit() {
    this.handlers.on<LeadNotice>(LEAD_EVENTS.created, (notice, eventId) => this.events.newLead(notice, eventId))
    this.handlers.on<LeadOwnerChange>(LEAD_EVENTS.ownerChanged, ({ ownerId, ...notice }, eventId) =>
      this.events.leadAssigned(notice, ownerId, eventId),
    )
    this.handlers.on<TaskNotice>(TASK_EVENTS.assigned, (notice, eventId) => this.events.taskAssigned(notice, eventId))
    this.handlers.on<NewLeadWhatsapp>(NEW_LEAD_WHATSAPP_EVENT, (whatsapp) => this.newLeadWhatsapp.send(whatsapp))
  }
}

export { NotificationEventsSubscriber }
