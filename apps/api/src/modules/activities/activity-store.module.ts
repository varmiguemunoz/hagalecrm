import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ActivityRepository } from '@/modules/activities/repositories/activity.repository'
import { ActivityStatsRepository } from '@/modules/activities/repositories/activity-stats.repository'
import { ACTIVITY_MODEL, ActivitySchema } from '@/modules/activities/schemas/activity.schema'

@Module({
  imports: [MongooseModule.forFeature([{ name: ACTIVITY_MODEL, schema: ActivitySchema }])],
  providers: [ActivityRepository, ActivityStatsRepository],
  exports: [ActivityRepository, ActivityStatsRepository],
})
class ActivityStoreModule {}

export { ActivityStoreModule }
