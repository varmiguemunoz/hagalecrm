import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ACTIVITY_MODEL, ActivitySchema } from '@/modules/activities/adapters/activity.schema'
import { MongoActivityRepository } from '@/modules/activities/adapters/activity.repository.mongo'
import { ACTIVITY_REPOSITORY } from '@/modules/activities/ports/activity.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: ACTIVITY_MODEL, schema: ActivitySchema }])],
  providers: [{ provide: ACTIVITY_REPOSITORY, useClass: MongoActivityRepository }],
  exports: [ACTIVITY_REPOSITORY],
})
export class ActivityStoreModule {}
