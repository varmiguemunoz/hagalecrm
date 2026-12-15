import { Module } from '@nestjs/common'
import { ConvertCrmToAgency } from '@/modules/workspaces/application/convert-crm-to-agency'
import { CreateAgencyCrm } from '@/modules/workspaces/application/create-agency-crm'
import { CreateAgency } from '@/modules/workspaces/application/create-agency'
import { CreateStandaloneCrm } from '@/modules/workspaces/application/create-standalone-crm'
import { FindAgencyCrm } from '@/modules/workspaces/application/find-agency-crm'
import { ListAgencyCrms } from '@/modules/workspaces/application/list-agency-crms'
import { ListMyWorkspaces } from '@/modules/workspaces/application/list-my-workspaces'
import { ResolveAgencyAccess } from '@/modules/workspaces/application/resolve-agency-access'
import { ResolveCrmAccess } from '@/modules/workspaces/application/resolve-crm-access'
import { SaveCrmAgreement } from '@/modules/workspaces/application/save-crm-agreement'
import { SaveLastContext } from '@/modules/workspaces/application/save-last-context'
import { UpdateAgencyCrm } from '@/modules/workspaces/application/update-agency-crm'
import { MongoCrmAgreementRepository } from '@/modules/workspaces/adapters/crm-agreement.repository.mongo'
import { CRM_AGREEMENT_REPOSITORY } from '@/modules/workspaces/ports/crm-agreement.repository'
import { MongoLastContextRepository } from '@/modules/workspaces/adapters/last-context.repository.mongo'
import { LAST_CONTEXT_REPOSITORY } from '@/modules/workspaces/ports/last-context.repository'
import { MongoMembershipRepository } from '@/modules/workspaces/adapters/membership.repository.mongo'
import { MEMBERSHIP_REPOSITORY } from '@/modules/workspaces/ports/membership.repository'
import { MongoOrganizationRepository } from '@/modules/workspaces/adapters/organization.repository.mongo'
import { ORGANIZATION_REPOSITORY } from '@/modules/workspaces/ports/organization.repository'
import { MembershipWorkspaceMembers } from '@/modules/workspaces/adapters/workspace-members.memberships'
import { WORKSPACE_MEMBERS } from '@/modules/workspaces/ports/workspace-members'
import { CRM_AGREEMENT_MODEL, CrmAgreementSchema } from '@/modules/workspaces/adapters/crm-agreement.schema'
import { LAST_CONTEXT_MODEL, LastContextSchema } from '@/modules/workspaces/adapters/last-context.schema'
import { MEMBERSHIP_MODEL, MembershipSchema } from '@/modules/workspaces/adapters/membership.schema'
import { ORGANIZATION_MODEL, OrganizationSchema } from '@/modules/workspaces/adapters/organization.schema'
import { AgenciesController } from '@/modules/workspaces/http/agencies.controller'
import { AgencyCrmsController } from '@/modules/workspaces/http/agency-crms.controller'
import { CrmsController } from '@/modules/workspaces/http/crms.controller'
import { LastContextController } from '@/modules/workspaces/http/last-context.controller'
import { AgencyAccessGuard } from '@/modules/workspaces/http/agency-access.guard'
import { CrmAccessGuard } from '@/modules/workspaces/http/crm-access.guard'
import { PermissionGuard } from '@/modules/workspaces/http/permission.guard'
import { MongooseModule } from '@nestjs/mongoose'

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
    ConvertCrmToAgency,
    CreateAgencyCrm,
    CreateAgency,
    CreateStandaloneCrm,
    FindAgencyCrm,
    ListAgencyCrms,
    ListMyWorkspaces,
    ResolveAgencyAccess,
    ResolveCrmAccess,
    SaveCrmAgreement,
    SaveLastContext,
    UpdateAgencyCrm,
    { provide: CRM_AGREEMENT_REPOSITORY, useClass: MongoCrmAgreementRepository },
    { provide: LAST_CONTEXT_REPOSITORY, useClass: MongoLastContextRepository },
    { provide: MEMBERSHIP_REPOSITORY, useClass: MongoMembershipRepository },
    { provide: ORGANIZATION_REPOSITORY, useClass: MongoOrganizationRepository },
    { provide: WORKSPACE_MEMBERS, useClass: MembershipWorkspaceMembers },
    AgencyAccessGuard,
    CrmAccessGuard,
    PermissionGuard,
  ],
  exports: [
    ORGANIZATION_REPOSITORY,
    MEMBERSHIP_REPOSITORY,
    WORKSPACE_MEMBERS,
    CRM_AGREEMENT_REPOSITORY,
    ResolveAgencyAccess,
    ResolveCrmAccess,
    ListMyWorkspaces,
    CreateAgency,
    CreateStandaloneCrm,
    CreateAgencyCrm,
    FindAgencyCrm,
    AgencyAccessGuard,
    CrmAccessGuard,
    PermissionGuard,
  ],
})
export class WorkspacesModule {}
