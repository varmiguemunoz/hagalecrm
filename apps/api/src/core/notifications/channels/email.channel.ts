import { Injectable } from '@nestjs/common'
import { EmailSender } from '@/core/email/email-sender'
import { NOTIFICATION_REGISTRY } from '@/core/notifications/notification.registry'
import type { NotificationEvent, NotificationMessage } from '@/core/notifications/notification.types'

@Injectable()
class EmailChannel {
  constructor(private readonly sender: EmailSender) {}

  async send(event: NotificationEvent, { recipient, data, idempotencyKey }: NotificationMessage) {
    const template = NOTIFICATION_REGISTRY[event].email
    if (!template || !recipient.email) return false

    const content = await template(data as never)
    await this.sender.send(idempotencyKey ? { to: recipient.email, ...content, idempotencyKey } : { to: recipient.email, ...content })
    return true
  }
}

export { EmailChannel }
