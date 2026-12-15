import { Inject, Injectable } from '@nestjs/common'
import { activityNotFound, assertCanDelete } from '@/modules/activities/domain/activity-rules'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/ports/activity.repository'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class DeleteActivity {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, activityId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const activity = await this.activities.findById(crmId, activityId)
      if (!activity) throw activityNotFound()

      assertCanDelete(activity, actorId)
      await this.activities.delete(crmId, activityId)
    })
  }
}
