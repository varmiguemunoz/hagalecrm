import { type Alarm, SystemAlarm } from '@/core/alerts/system-alarm'
import { Cache } from '@/core/cache/cache'

export class InMemoryClaimCache extends Cache {
  readonly claims = new Map<string, number>()

  constructor() {
    super(null as never)
  }

  override async claim(key: string, ttlSeconds: number) {
    if (this.claims.has(key)) return false
    this.claims.set(key, ttlSeconds)
    return true
  }
}

export class RecordingAlarm extends SystemAlarm {
  readonly raised: Alarm[] = []

  constructor() {
    super(null as never, null as never, { recipients: [], frontendUrl: '' })
  }

  override async raise(alarm: Alarm) {
    this.raised.push(alarm)
  }
}
