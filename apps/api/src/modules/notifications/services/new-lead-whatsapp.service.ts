import { Inject, Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { WhatsappSender } from '@/core/whatsapp/whatsapp-sender'
import { CLOCK, type Clock } from '@/core/time/clock'
import type { NewLeadWhatsapp } from '@/modules/notifications/events/notification.events'
import { newLeadWhatsappText } from '@/modules/notifications/helpers/new-lead-whatsapp.helper'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { LeadDetailsService } from '@/modules/notifications/services/lead-details.service'

@Injectable()
class NewLeadWhatsappService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly leadDetails: LeadDetailsService,
    private readonly whatsapp: WhatsappSender,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async send({ crmId, leadId, notificationId, phone }: NewLeadWhatsapp) {
    const notification = await this.notifications.findById(notificationId)
    if (!notification || notification.whatsappSentAt) return

    const lead = await this.leadDetails.find(crmId, leadId)
    if (!lead) return

    const message = { phone, crmName: notification.params.crmName ?? '', lead, link: notification.link }
    await this.whatsapp.send({ to: phone, text: newLeadWhatsappText(message, env.FRONTEND_URL) })
    await this.notifications.markWhatsappSent(notificationId, this.clock())
  }
}

export { NewLeadWhatsappService }
