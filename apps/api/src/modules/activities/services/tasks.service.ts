import { Injectable } from '@nestjs/common'
import { assertCanSeeTasksOf } from '@/modules/activities/helpers/activity-rules.helper'
import { ActivityRepository } from '@/modules/activities/repositories/activity.repository'
import { ActivityDirectoryService } from '@/modules/activities/services/activity-directory.service'
import type { TaskQuery, TaskViewer } from '@/modules/activities/types/activity.types'

@Injectable()
class TasksService {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectoryService,
  ) {}

  async list(crmId: string, viewer: TaskViewer, query: TaskQuery) {
    assertCanSeeTasksOf(viewer, query.assigneeId)
    const { items, total } = await this.activities.tasks(crmId, query)
    return { items: await this.directory.withNames(crmId, items, true), total }
  }
}

export { TasksService }
