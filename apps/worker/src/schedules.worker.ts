import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common'
import { type Job, Queue, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import { NotifyDueTasks } from '@hagalecrm/api/modules/notifications/application/notify-due-tasks'
import { SendWeeklyReports } from '@hagalecrm/api/modules/notifications/application/send-weekly-reports'
import { env } from '@hagalecrm/api/config/env'
import { QUEUE_CONNECTION, SCHEDULES_QUEUE } from '@/queue.connection'

export const DUE_TASKS_JOB = 'due-tasks'
export const WEEKLY_REPORT_JOB = 'weekly-report'

const DUE_TASKS_EVERY_MS = 5 * 60 * 1000
const MONDAY_AT_EIGHT = '0 8 * * 1'

@Injectable()
export class SchedulesWorker implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly queue: Queue
  private worker: Worker | null = null

  constructor(
    @Inject(QUEUE_CONNECTION) private readonly connection: Redis,
    private readonly notifyDueTasks: NotifyDueTasks,
    private readonly sendWeeklyReports: SendWeeklyReports,
  ) {
    this.queue = new Queue(SCHEDULES_QUEUE, { connection })
  }

  async onApplicationBootstrap() {
    await this.queue.upsertJobScheduler(DUE_TASKS_JOB, { every: DUE_TASKS_EVERY_MS }, { name: DUE_TASKS_JOB })
    await this.queue.upsertJobScheduler(
      WEEKLY_REPORT_JOB,
      { pattern: MONDAY_AT_EIGHT, tz: env.REPORT_TIMEZONE },
      { name: WEEKLY_REPORT_JOB },
    )
    this.worker = new Worker(SCHEDULES_QUEUE, (job) => this.run(job), { connection: this.connection })
  }

  async onApplicationShutdown() {
    await this.worker?.close()
    await this.queue.close()
  }

  run(job: Job) {
    const now = new Date()
    if (job.name === DUE_TASKS_JOB) return this.notifyDueTasks.execute(now)
    if (job.name === WEEKLY_REPORT_JOB) return this.sendWeeklyReports.execute(now)
    throw new Error(`Unknown scheduled job ${job.name}`)
  }
}
