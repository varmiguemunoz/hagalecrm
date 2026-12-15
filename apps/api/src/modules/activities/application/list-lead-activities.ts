import { Inject, Injectable } from '@nestjs/common'
import { withNames } from '@/modules/activities/application/activity-view'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { leadNotFound } from '@/modules/activities/domain/activity-rules'
import { ACTIVITY_REPOSITORY, type ActivityRepository, type TimelinePage } from '@/modules/activities/ports/activity.repository'

@Injectable()
export class ListLeadActivities {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, leadId: string, page: TimelinePage) {
    if (!(await this.directory.leadExists(crmId, leadId))) throw leadNotFound()

    const { items, nextCursor } = await this.activities.timeline(crmId, [leadId], page)
    return { items: await withNames(this.directory, crmId, items, false), nextCursor }
  }
}
