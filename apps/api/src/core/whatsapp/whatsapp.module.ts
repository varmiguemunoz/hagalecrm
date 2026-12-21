import { Global, Module } from '@nestjs/common'
import { env } from '@/config/env'
import { WhatsappSender } from '@/core/whatsapp/whatsapp-sender'
import { LogWhatsappSender } from '@/core/whatsapp/whatsapp-sender.log'
import { WasenderWhatsappSender } from '@/core/whatsapp/whatsapp-sender.wasender'

function createWhatsappSender() {
  if (!env.WASENDER_API_KEY) return new LogWhatsappSender()
  return new WasenderWhatsappSender(env.WASENDER_API_KEY)
}

@Global()
@Module({
  providers: [{ provide: WhatsappSender, useFactory: createWhatsappSender }],
  exports: [WhatsappSender],
})
export class WhatsappModule {}
