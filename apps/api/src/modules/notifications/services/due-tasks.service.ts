import { Injectable } from '@nestjs/common'
import { NotificationDispatcher } from '@/core/notifications/notification.dispatcher'
import { ActivityRepository } from '@/modules/activities'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'

const DUE_WINDOW_MS = 60 * 60 * 1000

@Injectable()
class DueTasksService {
  constructor(
    private readonly directory: NotificationDirectoryService,
    private readonly activities: ActivityRepository,
    private readonly dispatcher: NotificationDispatcher,
  ) {}

  async notify(now: Date) {
    const until = new Date(now.getTime() + DUE_WINDOW_MS)
    let notified = 0

    for (const crmId of await this.directory.activeCrmIds()) {
      const tasks = await this.activities.dueTasks(crmId, until)
      for (const task of tasks) {
        if (!task.assigneeId || !task.dueAt) continue
        await this.dispatcher.dispatch('task.due', { crmId, title: task.title ?? '', assigneeId: task.assigneeId, dueAt: task.dueAt })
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

export { DueTasksService }
