import { Injectable } from '@nestjs/common'
import { NotificationInbox } from '@/core/notifications/notification-inbox'
import type { NotificationMessage } from '@/core/notifications/notification.types'

@Injectable()
class InAppChannel {
  constructor(private readonly inbox: NotificationInbox) {}

  save(messages: NotificationMessage[], sourceId?: string) {
    if (messages.length === 0) return Promise.resolve([])
    return this.inbox.save(messages, sourceId)
  }
}

export { InAppChannel }
