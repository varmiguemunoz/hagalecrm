import { Global, Module } from '@nestjs/common'
import { EMAIL_SENDER } from '@/shared/domain/email-sender'
import { env } from '@/shared/infrastructure/config/env'
import { LogEmailSender } from './log-email.sender'
import { ResendEmailSender } from './resend-email.sender'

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
