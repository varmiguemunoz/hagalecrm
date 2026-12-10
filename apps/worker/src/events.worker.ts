import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common'
import { Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import { OutboxProcessor } from '@hagalecrm/api/shared/application/outbox-processor'
import { EVENTS_QUEUE, QUEUE_CONNECTION } from '@/queue.connection'

const CONCURRENCY = 5

@Injectable()
export class EventsWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private worker: Worker | null = null

  constructor(
    @Inject(QUEUE_CONNECTION) private readonly connection: Redis,
    private readonly processor: OutboxProcessor,
  ) {}

  onApplicationBootstrap() {
    this.worker = new Worker<{ eventId: string }>(EVENTS_QUEUE, (job) => this.processor.process(job.data.eventId), {
      connection: this.connection,
      concurrency: CONCURRENCY,
    })
  }

  async onApplicationShutdown() {
    await this.worker?.close()
  }
}
