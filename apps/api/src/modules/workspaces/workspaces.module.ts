import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AgenciesController } from '@/modules/workspaces/controllers/agencies.controller'
import { AgencyCrmsController } from '@/modules/workspaces/controllers/agency-crms.controller'
import { CrmsController } from '@/modules/workspaces/controllers/crms.controller'
import { LastContextController } from '@/modules/workspaces/controllers/last-context.controller'
import { AgencyAccessGuard } from '@/modules/workspaces/guards/agency-access.guard'
import { CrmAccessGuard } from '@/modules/workspaces/guards/crm-access.guard'
import { PermissionGuard } from '@/modules/workspaces/guards/permission.guard'
import { CrmAgreementRepository } from '@/modules/workspaces/repositories/crm-agreement.repository'
import { LastContextRepository } from '@/modules/workspaces/repositories/last-context.repository'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import { WorkspaceMembersRepository } from '@/modules/workspaces/repositories/workspace-members.repository'
import { CRM_AGREEMENT_MODEL, CrmAgreementSchema } from '@/modules/workspaces/schemas/crm-agreement.schema'
import { LAST_CONTEXT_MODEL, LastContextSchema } from '@/modules/workspaces/schemas/last-context.schema'
import { MEMBERSHIP_MODEL, MembershipSchema } from '@/modules/workspaces/schemas/membership.schema'
import { ORGANIZATION_MODEL, OrganizationSchema } from '@/modules/workspaces/schemas/organization.schema'
import { AgenciesService } from '@/modules/workspaces/services/agencies.service'
import { CrmAgreementsService } from '@/modules/workspaces/services/crm-agreements.service'
import { CrmDeletionService } from '@/modules/workspaces/services/crm-deletion.service'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import { MyWorkspacesService } from '@/modules/workspaces/services/my-workspaces.service'
import { WorkspaceAccessService } from '@/modules/workspaces/services/workspace-access.service'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CRM_AGREEMENT_MODEL, schema: CrmAgreementSchema },
      { name: LAST_CONTEXT_MODEL, schema: LastContextSchema },
      { name: MEMBERSHIP_MODEL, schema: MembershipSchema },
      { name: ORGANIZATION_MODEL, schema: OrganizationSchema },
    ]),
  ],
  controllers: [AgenciesController, AgencyCrmsController, CrmsController, LastContextController],
  providers: [
    AgenciesService,
    CrmAgreementsService,
    CrmsService,
    CrmDeletionService,
    MyWorkspacesService,
    WorkspaceAccessService,
    CrmAgreementRepository,
    LastContextRepository,
    MembershipRepository,
    OrganizationRepository,
    WorkspaceMembersRepository,
    AgencyAccessGuard,
    CrmAccessGuard,
    PermissionGuard,
  ],
  exports: [
    OrganizationRepository,
    MembershipRepository,
    WorkspaceMembersRepository,
    CrmAgreementRepository,
    WorkspaceAccessService,
    MyWorkspacesService,
    AgenciesService,
    CrmsService,
    AgencyAccessGuard,
    CrmAccessGuard,
    PermissionGuard,
  ],
})
class WorkspacesModule {}

export { WorkspacesModule }
