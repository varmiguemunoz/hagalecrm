import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common'
import { type Job, UnrecoverableError, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import { DomainError } from '@hagalecrm/api/core/errors/domain-error'
import { INTAKE_RETRY_QUEUE } from '@hagalecrm/api/modules/intake/services/intake-retry-queue.service'
import { LeadIntakeService } from '@hagalecrm/api/modules/intake/services/lead-intake.service'
import type { PendingIntakeJob } from '@hagalecrm/api/modules/intake/types/pending-intake.types'
import { QUEUE_CONNECTION } from '@/queue.connection'

@Injectable()
export class IntakeWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(IntakeWorker.name)
  private worker: Worker<PendingIntakeJob> | null = null

  constructor(
    @Inject(QUEUE_CONNECTION) private readonly connection: Redis,
    private readonly leadIntake: LeadIntakeService,
  ) {}

  onApplicationBootstrap() {
    this.worker = new Worker<PendingIntakeJob>(INTAKE_RETRY_QUEUE, (job) => this.run(job), { connection: this.connection })
    this.worker.on('failed', (job, error) => this.logger.error(`Kept lead ${job?.id} did not get in: ${error.message}`))
  }

  async onApplicationShutdown() {
    await this.worker?.close()
  }

  private async run({ data }: Job<PendingIntakeJob>) {
    try {
      await this.leadIntake.process({ ...data, receivedAt: new Date(data.receivedAt) })
    } catch (error) {
      if (error instanceof DomainError) throw new UnrecoverableError(error.message)
      throw error
    }
  }
}
