import { Module } from '@nestjs/common'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { PipelinesModule } from '@/modules/pipelines/pipelines.module'
import { AgencyCrmCreationController } from '@/modules/onboarding/controllers/agency-crm-creation.controller'
import { OnboardingController } from '@/modules/onboarding/controllers/onboarding.controller'

@Module({
  imports: [WorkspacesModule, PipelinesModule],
  controllers: [OnboardingController, AgencyCrmCreationController],
})
class OnboardingModule {}

export { OnboardingModule }
