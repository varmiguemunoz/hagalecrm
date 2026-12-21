import { Inject, Injectable } from '@nestjs/common'
import { NotificationInbox } from '@/core/notifications/notification-inbox'
import { NOTIFICATION_REGISTRY } from '@/core/notifications/notification.registry'
import type { NotificationEvent, NotificationMessage } from '@/core/notifications/notification.types'
import { CLOCK, type Clock } from '@/core/time/clock'
import { WhatsappSender } from '@/core/whatsapp/whatsapp-sender'

@Injectable()
class WhatsappChannel {
  constructor(
    private readonly sender: WhatsappSender,
    private readonly inbox: NotificationInbox,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async send(event: NotificationEvent, { recipient, data, notificationId, whatsappSentAt }: NotificationMessage) {
    const template = NOTIFICATION_REGISTRY[event].whatsapp
    if (!template || !recipient.phone || whatsappSentAt) return false

    const text = template(data as never)
    if (!text) return false

    await this.sender.send({ to: recipient.phone, text })
    if (notificationId) await this.inbox.markWhatsappSent(notificationId, this.clock())
    return true
  }
}

export { WhatsappChannel }
