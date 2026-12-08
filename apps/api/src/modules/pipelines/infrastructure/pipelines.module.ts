import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines/domain/stage.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { StagesController } from './http/stages.controller'
import { MongoStageRepository } from './persistence/mongo-stage.repository'
import { STAGE_MODEL, StageSchema } from './persistence/stage.schema'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [MongooseModule.forFeature([{ name: STAGE_MODEL, schema: StageSchema }]), OrganizationsModule],
  controllers: [StagesController],
  providers: [
    { provide: STAGE_REPOSITORY, useClass: MongoStageRepository },
    {
      provide: SeedPipeline,
      inject: [STAGE_REPOSITORY, UNIT_OF_WORK],
      useFactory: (stages: StageRepository, unitOfWork: UnitOfWork) => new SeedPipeline(stages, unitOfWork),
    },
  ],
  exports: [SeedPipeline, STAGE_REPOSITORY],
})
export class PipelinesModule {}
