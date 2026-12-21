import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { WhatsappChannel } from '@/core/notifications/channels/whatsapp.channel'
import type { NewLeadWhatsapp } from '@/modules/notifications/events/notification.events'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { LeadDetailsService } from '@/modules/notifications/services/lead-details.service'

@Injectable()
class NewLeadWhatsappService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly leadDetails: LeadDetailsService,
    private readonly whatsapp: WhatsappChannel,
  ) {}

  async send({ crmId, leadId, notificationId, phone }: NewLeadWhatsapp) {
    const notification = await this.notifications.findById(notificationId)
    if (!notification || notification.whatsappSentAt) return

    const lead = await this.leadDetails.find(crmId, leadId)
    const data = { crmName: notification.params.crmName ?? '', lead, link: `${env.FRONTEND_URL}${notification.link}` }
    const recipient = { userId: notification.userId, email: null, phone }
    await this.whatsapp.send('lead.created', { recipient, data, notificationId, whatsappSentAt: null })
  }
}

export { NewLeadWhatsappService }
