import type { WhatsappMessage, WhatsappSender } from '@/core/whatsapp/whatsapp-sender'

export class InMemoryWhatsappSender implements WhatsappSender {
  readonly sent: WhatsappMessage[] = []

  async send(message: WhatsappMessage) {
    this.sent.push(message)
  }
}
