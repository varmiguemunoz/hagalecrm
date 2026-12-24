import { Global, Module } from '@nestjs/common'
import { env } from '@/config/env'
import { parseAlertEmails } from '@/core/alerts/alert-emails.helper'
import { SystemAlarm } from '@/core/alerts/system-alarm'
import { Cache } from '@/core/cache/cache'
import { EmailSender } from '@/core/email/email-sender'

function createSystemAlarm(sender: EmailSender, cache: Cache) {
  return new SystemAlarm(sender, cache, { recipients: parseAlertEmails(env.ALERT_EMAILS), frontendUrl: env.FRONTEND_URL })
}

@Global()
@Module({
  providers: [{ provide: SystemAlarm, inject: [EmailSender, Cache], useFactory: createSystemAlarm }],
  exports: [SystemAlarm],
})
class AlertsModule {}

export { AlertsModule }
