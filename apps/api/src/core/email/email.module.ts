import { Global, Module } from '@nestjs/common'
import { EMAIL_SENDER } from '@/core/email/email-sender'
import { env } from '@/config/env'
import { LogEmailSender } from '@/core/email/email-sender.log'
import { ResendEmailSender } from '@/core/email/email-sender.resend'

function createEmailSender() {
  if (!env.RESEND_API_KEY) return new LogEmailSender()
  return new ResendEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM)
}

@Global()
@Module({
  providers: [{ provide: EMAIL_SENDER, useFactory: createEmailSender }],
  exports: [EMAIL_SENDER],
})
export class EmailModule {}
