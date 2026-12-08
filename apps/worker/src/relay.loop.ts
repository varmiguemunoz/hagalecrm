import { Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common'
import { OutboxRelay } from '@hagalecrm/api/shared/application/outbox-relay'

const RELAY_EVERY_MS = 1000

@Injectable()
export class RelayLoop implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(RelayLoop.name)
  private timer: NodeJS.Timeout | null = null
  private running = false

  constructor(private readonly relay: OutboxRelay) {}

  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.tick(), RELAY_EVERY_MS)
  }

  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer)
  }

  private async tick() {
    if (this.running) return
    this.running = true
    try {
      await this.relay.relay()
    } catch (error) {
      this.logger.error('Could not relay the outbox', error instanceof Error ? error.stack : String(error))
    } finally {
      this.running = false
    }
  }
}
