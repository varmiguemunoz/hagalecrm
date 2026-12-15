import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { TASK_EVENTS, type TaskNotice } from '@/modules/activities'
import { LEAD_EVENTS, type LeadOwnerChange, type LeadNotice } from '@/modules/leads'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { SendNewLeadWhatsapp } from '@/modules/notifications/application/send-new-lead-whatsapp'
import { NEW_LEAD_WHATSAPP_EVENT, type NewLeadWhatsapp } from '@/modules/notifications/ports/new-lead-whatsapp-queue'

@Injectable()
export class NotificationEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly events: NotificationEvents,
    private readonly sendNewLeadWhatsapp: SendNewLeadWhatsapp,
  ) {}

  onModuleInit() {
    this.handlers.on<LeadNotice>(LEAD_EVENTS.created, (notice, eventId) => this.events.newLead(notice, eventId))
    this.handlers.on<LeadOwnerChange>(LEAD_EVENTS.ownerChanged, ({ ownerId, ...notice }, eventId) =>
      this.events.leadAssigned(notice, ownerId, eventId),
    )
    this.handlers.on<TaskNotice>(TASK_EVENTS.assigned, (notice, eventId) => this.events.taskAssigned(notice, eventId))
    this.handlers.on<NewLeadWhatsapp>(NEW_LEAD_WHATSAPP_EVENT, (whatsapp) => this.sendNewLeadWhatsapp.execute(whatsapp))
  }
}
