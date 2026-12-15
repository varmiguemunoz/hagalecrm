import { Inject, Injectable } from '@nestjs/common'
import { CLOCK, type Clock } from '@/core/time/clock'
import { LEAD_DETAILS, type LeadDetailsReader } from '@/modules/notifications/ports/lead-details'
import { NEW_LEAD_MESSENGER, type NewLeadMessenger } from '@/modules/notifications/ports/new-lead-messenger'
import type { NewLeadWhatsapp } from '@/modules/notifications/ports/new-lead-whatsapp-queue'
import { NOTIFICATION_REPOSITORY, type NotificationRepository } from '@/modules/notifications/ports/notification.repository'

@Injectable()
export class SendNewLeadWhatsapp {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY) private readonly notifications: NotificationRepository,
    @Inject(LEAD_DETAILS) private readonly leadDetails: LeadDetailsReader,
    @Inject(NEW_LEAD_MESSENGER) private readonly messenger: NewLeadMessenger,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute({ crmId, leadId, notificationId, phone }: NewLeadWhatsapp) {
    const notification = await this.notifications.findById(notificationId)
    if (!notification || notification.whatsappSentAt) return

    const lead = await this.leadDetails.find(crmId, leadId)
    if (!lead) return

    await this.messenger.send({ phone, crmName: notification.params.crmName ?? '', lead, link: notification.link })
    await this.notifications.markWhatsappSent(notificationId, this.clock())
  }
}
