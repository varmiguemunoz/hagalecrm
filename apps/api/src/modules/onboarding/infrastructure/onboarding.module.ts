import { Module } from '@nestjs/common'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { PipelinesModule } from '@/modules/pipelines/infrastructure/pipelines.module'
import { AgencyCrmCreationController } from './http/agency-crm-creation.controller'
import { OnboardingController } from './http/onboarding.controller'

@Module({
  imports: [OrganizationsModule, PipelinesModule],
  controllers: [OnboardingController, AgencyCrmCreationController],
})
export class OnboardingModule {}
