import { Inject, Injectable } from '@nestjs/common'
import { withNames } from '@/modules/activities/application/activity-view'
import type { Activity } from '@/modules/activities/domain/activity'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { activityNotFound } from '@/modules/activities/domain/activity-rules'

@Injectable()
export class DescribeActivity {
  constructor(@Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory) {}

  async execute(crmId: string, activity: Activity) {
    const [view] = await withNames(this.directory, crmId, [activity], false)
    if (!view) throw activityNotFound()
    return view
  }
}
