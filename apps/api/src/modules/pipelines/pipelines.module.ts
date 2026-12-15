import { Module } from '@nestjs/common'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { MongoStageRepository } from '@/modules/pipelines/adapters/stage.repository.mongo'
import { STAGE_REPOSITORY } from '@/modules/pipelines/ports/stage.repository'
import { STAGE_MODEL, StageSchema } from '@/modules/pipelines/adapters/stage.schema'
import { StagesController } from '@/modules/pipelines/http/stages.controller'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { MongooseModule } from '@nestjs/mongoose'

@Module({
  imports: [MongooseModule.forFeature([{ name: STAGE_MODEL, schema: StageSchema }]), WorkspacesModule],
  controllers: [StagesController],
  providers: [SeedPipeline, { provide: STAGE_REPOSITORY, useClass: MongoStageRepository }],
  exports: [SeedPipeline, STAGE_REPOSITORY],
})
export class PipelinesModule {}
