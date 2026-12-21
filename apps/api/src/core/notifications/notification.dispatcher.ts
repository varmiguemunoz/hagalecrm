import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { EmailChannel } from '@/core/notifications/channels/email.channel'
import { InAppChannel } from '@/core/notifications/channels/in-app.channel'
import { WhatsappChannel } from '@/core/notifications/channels/whatsapp.channel'
import { NotificationAudience } from '@/core/notifications/notification-audience'
import { NOTIFICATION_EVENTS, NOTIFICATION_REGISTRY } from '@/core/notifications/notification.registry'
import type { DispatchResult, NotificationEvent } from '@/core/notifications/notification.types'

@Injectable()
class NotificationDispatcher implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly audience: NotificationAudience,
    private readonly inApp: InAppChannel,
    private readonly email: EmailChannel,
    private readonly whatsapp: WhatsappChannel,
  ) {}

  onModuleInit() {
    for (const event of NOTIFICATION_EVENTS) {
      this.handlers.on(event, async (payload, eventId) => {
        const { failures } = await this.dispatch(event, payload, eventId)
        if (failures.length > 0) throw failures[0]
      })
    }
  }

  async dispatch(event: NotificationEvent, payload: unknown, sourceId?: string): Promise<DispatchResult> {
    const found = await this.audience.messagesFor(event, payload, sourceId)
    const messages = NOTIFICATION_REGISTRY[event].inApp ? await this.inApp.save(found, sourceId) : found

    const result: DispatchResult = { sent: 0, failures: [] }
    for (const message of messages) {
      await this.deliver(() => this.email.send(event, message), result)
      await this.deliver(() => this.whatsapp.send(event, message), result)
    }
    return result
  }

  private async deliver(send: () => Promise<boolean>, result: DispatchResult) {
    try {
      if (await send()) result.sent += 1
    } catch (error) {
      result.failures.push(error)
    }
  }
}

export { NotificationDispatcher }
