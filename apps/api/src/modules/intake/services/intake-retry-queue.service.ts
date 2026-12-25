import { Inject, Injectable, Logger, type OnModuleDestroy } from '@nestjs/common'
import { Queue } from 'bullmq'
import type { Redis } from 'ioredis'
import { isRedisReady, REDIS_CLIENT } from '@/core/cache/redis.client'
import type { PendingIntake, PendingIntakeJob } from '@/modules/intake/types/pending-intake.types'

const INTAKE_RETRY_QUEUE = 'intake-retries'
const RETRY_EVERY_MS = 30_000
const KEEP_REJECTED_SECONDS = 90 * 24 * 60 * 60

@Injectable()
class IntakeRetryQueue implements OnModuleDestroy {
  private readonly logger = new Logger(IntakeRetryQueue.name)
  private queue: Queue<PendingIntakeJob> | null = null

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async add({ keyHash, payload, receivedAt }: PendingIntake, delayMs: number) {
    if (!isRedisReady(this.redis)) throw new Error('Redis is not ready')

    const job = { keyHash, payload, receivedAt: receivedAt.toISOString() }
    await this.openQueue().add('lead', job, {
      delay: delayMs,
      attempts: Number.MAX_SAFE_INTEGER,
      backoff: { type: 'fixed', delay: RETRY_EVERY_MS },
      removeOnComplete: true,
      removeOnFail: { age: KEEP_REJECTED_SECONDS },
    })
  }

  async onModuleDestroy() {
    await this.queue?.close()
  }

  private openQueue() {
    if (this.queue) return this.queue
    this.queue = new Queue<PendingIntakeJob>(INTAKE_RETRY_QUEUE, { connection: this.redis })
    this.queue.on('error', (error) => this.logger.error(error.message))
    return this.queue
  }
}

export { INTAKE_RETRY_QUEUE, IntakeRetryQueue }
