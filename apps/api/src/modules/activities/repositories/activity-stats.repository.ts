import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { ACTIVITY_MODEL, type ActivityDocument } from '@/modules/activities/schemas/activity.schema'

interface ActivityPeriod {
  from: Date
  to: Date
}

@Injectable()
class ActivityStatsRepository {
  constructor(@InjectModel(ACTIVITY_MODEL) private readonly model: Model<ActivityDocument>) {}

  async loggedInPeriod(crmId: string, { from, to }: ActivityPeriod) {
    const createdAt = { $gte: from, $lt: to }
    const [calls, meetings] = await Promise.all([
      this.model.countDocuments({ crmId: toObjectId(crmId), type: 'call', createdAt }),
      this.model.countDocuments({ crmId: toObjectId(crmId), type: 'meeting', createdAt }),
    ])
    return { calls, meetings }
  }

  overdueTasks(crmId: string, now: Date) {
    return this.model.countDocuments({ crmId: toObjectId(crmId), type: 'task', completedAt: null, dueAt: { $ne: null, $lt: now } })
  }
}

export { ActivityStatsRepository }
