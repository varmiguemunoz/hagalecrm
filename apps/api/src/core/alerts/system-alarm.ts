import { Logger } from '@nestjs/common'
import { Cache } from '@/core/cache/cache'
import { EmailSender } from '@/core/email/email-sender'
import { systemAlarmEmail } from '@/core/email/templates/system-alarm.template'

const THROTTLE_SECONDS = 15 * 60

type AlarmKind = 'outbox_failed' | 'intake_failed' | 'intake_queued'

interface Alarm {
  kind: AlarmKind
  crmId?: string | null
  summary: string
  detail: string
  path?: string
}

interface AlarmSettings {
  recipients: string[]
  frontendUrl: string
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

function throttleKeyOf({ kind, crmId }: Alarm) {
  return `alarm:${kind}:${crmId ?? 'system'}`
}

class SystemAlarm {
  private readonly logger = new Logger('SystemAlarm')

  constructor(
    private readonly sender: EmailSender,
    private readonly cache: Cache,
    private readonly settings: AlarmSettings,
  ) {}

  async raise(alarm: Alarm) {
    this.logger.error(`${alarm.summary}: ${alarm.detail}`)
    try {
      await this.notify(alarm)
    } catch (error) {
      this.logger.error(`The ${alarm.kind} alarm could not be sent: ${messageOf(error)}`)
    }
  }

  private async notify(alarm: Alarm) {
    if (this.settings.recipients.length === 0) return
    const isFirstInWindow = await this.cache.claim(throttleKeyOf(alarm), THROTTLE_SECONDS)
    if (!isFirstInWindow) return

    const email = await systemAlarmEmail({ summary: alarm.summary, detail: alarm.detail, link: this.linkOf(alarm) })
    for (const to of this.settings.recipients) await this.sender.send({ to, ...email })
  }

  private linkOf({ path }: Alarm) {
    return `${this.settings.frontendUrl}${path ?? '/'}`
  }
}

export { type Alarm, type AlarmKind, type AlarmSettings, SystemAlarm }
