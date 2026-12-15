import { Inject, Injectable } from '@nestjs/common'
import { withNames } from '@/modules/activities/application/activity-view'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { assertCanSeeTasksOf, type TaskViewer } from '@/modules/activities/domain/activity-rules'
import { ACTIVITY_REPOSITORY, type ActivityRepository, type TaskQuery } from '@/modules/activities/ports/activity.repository'

@Injectable()
export class ListTasks {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, viewer: TaskViewer, query: TaskQuery) {
    assertCanSeeTasksOf(viewer, query.assigneeId)
    const { items, total } = await this.activities.tasks(crmId, query)
    return { items: await withNames(this.directory, crmId, items, true), total }
  }
}
