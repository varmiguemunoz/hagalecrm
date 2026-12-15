import { Inject, Injectable } from '@nestjs/common'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'

const DUE_WINDOW_MS = 60 * 60 * 1000

@Injectable()
export class NotifyDueTasks {
  constructor(
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    private readonly events: NotificationEvents,
  ) {}

  async execute(now: Date) {
    const until = new Date(now.getTime() + DUE_WINDOW_MS)
    let notified = 0

    for (const crmId of await this.directory.activeCrmIds()) {
      const tasks = await this.activities.dueTasks(crmId, until)
      for (const task of tasks) {
        if (!task.assigneeId || !task.dueAt) continue
        await this.events.taskDue({ crmId, title: task.title ?? '', assigneeId: task.assigneeId }, task.dueAt)
      }
      if (tasks.length > 0)
        await this.activities.markDueNotified(
          crmId,
          tasks.map((task) => task.id),
          now,
        )
      notified += tasks.length
    }
    return notified
  }
}
