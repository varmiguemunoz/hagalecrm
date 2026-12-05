import { Injectable, Logger, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common'
import { NotifyDueTasks, SendWeeklyReports } from '@/modules/notifications/application/scheduled-jobs'
import { weeklyReportRunKey } from '@/modules/notifications/domain/weekly-schedule'
import { env } from '@/shared/infrastructure/config/env'
import { MongoJobLock } from './mongo-job.lock'

const TICK_MS = 5 * 60 * 1000
const HOLD_MS = 4 * 60 * 1000
const DUE_TASKS_JOB = 'due-tasks'
const WEEKLY_REPORT_JOB = 'weekly-report'

@Injectable()
export class JobScheduler implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(JobScheduler.name)
  private timer: NodeJS.Timeout | null = null

  constructor(
    private readonly lock: MongoJobLock,
    private readonly notifyDueTasks: NotifyDueTasks,
    private readonly sendWeeklyReports: SendWeeklyReports,
  ) {}

  onApplicationBootstrap() {
    if (!env.JOBS_ENABLED) return
    this.timer = setInterval(() => void this.tick(new Date()), TICK_MS)
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer)
  }

  async tick(now: Date) {
    await Promise.all([this.runDueTasks(now), this.runWeeklyReport(now)])
  }

  private async runDueTasks(now: Date) {
    await this.exclusively(DUE_TASKS_JOB, () => this.notifyDueTasks.execute(now))
  }

  private async runWeeklyReport(now: Date) {
    const runKey = weeklyReportRunKey(now, env.REPORT_TIMEZONE)
    if (!runKey || (await this.lock.lastRunKey(WEEKLY_REPORT_JOB)) === runKey) return

    await this.exclusively(WEEKLY_REPORT_JOB, async () => {
      if ((await this.lock.lastRunKey(WEEKLY_REPORT_JOB)) === runKey) return
      await this.sendWeeklyReports.execute(now)
      await this.lock.saveRunKey(WEEKLY_REPORT_JOB, runKey)
    })
  }

  private async exclusively(name: string, job: () => Promise<unknown>) {
    if (!(await this.lock.acquire(name, HOLD_MS))) return
    try {
      await job()
    } catch (error) {
      this.logger.error(`Job ${name} failed`, error instanceof Error ? error.stack : String(error))
    } finally {
      await this.lock.release(name)
    }
  }
}
