import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ACTIVITY_REPOSITORY } from '@/modules/activities/domain/activity.repository'
import { ACTIVITY_MODEL, ActivitySchema } from './persistence/activity.schema'
import { MongoActivityRepository } from './persistence/mongo-activity.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: ACTIVITY_MODEL, schema: ActivitySchema }])],
  providers: [{ provide: ACTIVITY_REPOSITORY, useClass: MongoActivityRepository }],
  exports: [ACTIVITY_REPOSITORY],
})
export class ActivityPersistenceModule {}
