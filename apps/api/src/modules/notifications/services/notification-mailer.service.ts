import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EmailSender } from '@/core/email/email-sender'
import { notificationEmail } from '@/modules/notifications/helpers/notification-email.helper'
import type { Notification, Recipient } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationMailerService {
  constructor(private readonly email: EmailSender) {}

  async send(notification: Notification, recipient: Recipient) {
    if (!recipient.email) return
    await this.email.send(notificationEmail(notification, recipient.email, env.FRONTEND_URL))
  }
}

export { NotificationMailerService }
