import { Inject, Injectable } from '@nestjs/common'
import { withNames } from '@/modules/activities/application/activity-view'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { ACTIVITY_REPOSITORY, type ActivityRepository, type TimelinePage } from '@/modules/activities/ports/activity.repository'

@Injectable()
export class ListRecentActivity {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, page: TimelinePage) {
    const { items, nextCursor } = await this.activities.timeline(crmId, 'all', page)
    return { items: await withNames(this.directory, crmId, items, true), nextCursor }
  }
}
