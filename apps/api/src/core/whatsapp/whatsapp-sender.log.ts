import { Logger } from '@nestjs/common'
import type { Whatsapp, WhatsappSender } from '@/core/whatsapp/whatsapp-sender'

export class LogWhatsappSender implements WhatsappSender {
  private readonly logger = new Logger('Whatsapp')

  async send({ id }: Whatsapp) {
    this.logger.log(`Whatsapp Message Sent To ${id}`)
  }
}
