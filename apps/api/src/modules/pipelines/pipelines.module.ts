import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { StagesController } from '@/modules/pipelines/controllers/stages.controller'
import { StageRepository } from '@/modules/pipelines/repositories/stage.repository'
import { STAGE_MODEL, StageSchema } from '@/modules/pipelines/schemas/stage.schema'
import { PipelineSeedService } from '@/modules/pipelines/services/pipeline-seed.service'
import { StagesService } from '@/modules/pipelines/services/stages.service'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { PipelineCrmEventsSubscriber } from '@/modules/pipelines/subscribers/pipeline-crm-events.subscriber'

@Module({
  imports: [MongooseModule.forFeature([{ name: STAGE_MODEL, schema: StageSchema }]), WorkspacesModule],
  controllers: [StagesController],
  providers: [PipelineCrmEventsSubscriber, PipelineSeedService, StagesService, StageRepository],
  exports: [PipelineSeedService, StageRepository],
})
class PipelinesModule {}

export { PipelinesModule }
