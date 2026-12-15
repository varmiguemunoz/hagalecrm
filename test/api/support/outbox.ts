import type { INestApplication } from '@nestjs/common'
import { OutboxProcessor } from '@/core/events/outbox-processor'

export function drainOutbox(app: INestApplication) {
  return app.get(OutboxProcessor).drain()
}
