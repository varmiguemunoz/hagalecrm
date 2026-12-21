import { Logger } from '@nestjs/common'
import { type WhatsappMessage, WhatsappSender } from '@/core/whatsapp/whatsapp-sender'

const WASENDER_SEND_MESSAGE_URL = 'https://www.wasenderapi.com/api/send-message'

export class WasenderWhatsappSender extends WhatsappSender {
  private readonly logger = new Logger(WasenderWhatsappSender.name)

  constructor(private readonly apiKey: string) {
    super()
  }

  async send({ to, text }: WhatsappMessage) {
    const response = await fetch(WASENDER_SEND_MESSAGE_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, text }),
    })

    if (!response.ok) {
      this.logger.error(`Wasender answered ${response.status}: ${await response.text()}`)
      throw new Error('The WhatsApp message could not be sent')
    }
  }
}
