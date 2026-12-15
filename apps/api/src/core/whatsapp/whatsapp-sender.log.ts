import { Logger } from '@nestjs/common'
import type { WhatsappMessage, WhatsappSender } from '@/core/whatsapp/whatsapp-sender'

export class LogWhatsappSender implements WhatsappSender {
  private readonly logger = new Logger('Whatsapp')

  async send({ to, text }: WhatsappMessage) {
    this.logger.log(`WhatsApp to ${to}\n${text}`)
  }
}
