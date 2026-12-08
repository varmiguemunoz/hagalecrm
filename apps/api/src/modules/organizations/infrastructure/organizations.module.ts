import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ConvertCrmToAgency } from '@/modules/organizations/application/convert-crm-to-agency'
import { CreateAgency } from '@/modules/organizations/application/create-agency'
import { CreateAgencyCrm } from '@/modules/organizations/application/create-agency-crm'
import { CreateStandaloneCrm } from '@/modules/organizations/application/create-standalone-crm'
import { FindAgencyCrm } from '@/modules/organizations/application/find-agency-crm'
import { GetCrmAgreement } from '@/modules/organizations/application/get-crm-agreement'
import { ListAgencyCrms } from '@/modules/organizations/application/list-agency-crms'
import { ListMyWorkspaces } from '@/modules/organizations/application/list-my-workspaces'
import { ResolveAgencyAccess } from '@/modules/organizations/application/resolve-agency-access'
import { ResolveCrmAccess } from '@/modules/organizations/application/resolve-crm-access'
import { SaveCrmAgreement } from '@/modules/organizations/application/save-crm-agreement'
import { SaveLastContext } from '@/modules/organizations/application/save-last-context'
import { UpdateAgencyCrm } from '@/modules/organizations/application/update-agency-crm'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import { LAST_CONTEXT_REPOSITORY, type LastContextRepository } from '@/modules/organizations/domain/last-context.repository'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import { WORKSPACE_MEMBERS } from '@/modules/organizations/domain/workspace-members'
import { MembershipWorkspaceMembers } from './membership-workspace.members'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { AgencyAccessGuard } from './http/access/agency-access.guard'
import { CrmAccessGuard } from './http/access/crm-access.guard'
import { PermissionGuard } from './http/access/permission.guard'
import { AgenciesController } from './http/agencies.controller'
import { AgencyCrmsController } from './http/agency-crms.controller'
import { CrmsController } from './http/crms.controller'
import { LastContextController } from './http/last-context.controller'
import { CRM_AGREEMENT_MODEL, CrmAgreementSchema } from './persistence/crm-agreement.schema'
import { LAST_CONTEXT_MODEL, LastContextSchema } from './persistence/last-context.schema'
import { MEMBERSHIP_MODEL, MembershipSchema } from './persistence/membership.schema'
import { MongoCrmAgreementRepository } from './persistence/mongo-crm-agreement.repository'
import { MongoLastContextRepository } from './persistence/mongo-last-context.repository'
import { MongoMembershipRepository } from './persistence/mongo-membership.repository'
import { MongoOrganizationRepository } from './persistence/mongo-organization.repository'
import { ORGANIZATION_MODEL, OrganizationSchema } from './persistence/organization.schema'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

const repositories = [ORGANIZATION_REPOSITORY, MEMBERSHIP_REPOSITORY]
const repositoriesWithLastContext = [...repositories, LAST_CONTEXT_REPOSITORY]
const onboardingPorts = [ORGANIZATION_REPOSITORY, MEMBERSHIP_REPOSITORY, AUDIT_LOG]
const agreementPorts = [ORGANIZATION_REPOSITORY, CRM_AGREEMENT_REPOSITORY, AUDIT_LOG]

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ORGANIZATION_MODEL, schema: OrganizationSchema },
      { name: MEMBERSHIP_MODEL, schema: MembershipSchema },
      { name: LAST_CONTEXT_MODEL, schema: LastContextSchema },
      { name: CRM_AGREEMENT_MODEL, schema: CrmAgreementSchema },
    ]),
  ],
  controllers: [AgenciesController, AgencyCrmsController, CrmsController, LastContextController],
  providers: [
    { provide: ORGANIZATION_REPOSITORY, useClass: MongoOrganizationRepository },
    { provide: MEMBERSHIP_REPOSITORY, useClass: MongoMembershipRepository },
    { provide: LAST_CONTEXT_REPOSITORY, useClass: MongoLastContextRepository },
    { provide: CRM_AGREEMENT_REPOSITORY, useClass: MongoCrmAgreementRepository },
    {
      provide: WORKSPACE_MEMBERS,
      inject: [ORGANIZATION_REPOSITORY, MEMBERSHIP_REPOSITORY],
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository) =>
        new MembershipWorkspaceMembers(organizations, memberships),
    },
    {
      provide: ResolveAgencyAccess,
      inject: repositories,
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository) =>
        new ResolveAgencyAccess(organizations, memberships),
    },
    {
      provide: ResolveCrmAccess,
      inject: repositories,
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository) =>
        new ResolveCrmAccess(organizations, memberships),
    },
    {
      provide: ListAgencyCrms,
      inject: [ORGANIZATION_REPOSITORY, CRM_AGREEMENT_REPOSITORY],
      useFactory: (organizations: OrganizationRepository, agreements: CrmAgreementRepository) =>
        new ListAgencyCrms(organizations, agreements),
    },
    {
      provide: CreateAgency,
      inject: [...onboardingPorts, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new CreateAgency(organizations, memberships, auditLog, unitOfWork),
    },
    {
      provide: CreateStandaloneCrm,
      inject: [...onboardingPorts, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new CreateStandaloneCrm(organizations, memberships, auditLog, unitOfWork),
    },
    {
      provide: CreateAgencyCrm,
      inject: [...agreementPorts, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, agreements: CrmAgreementRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new CreateAgencyCrm(organizations, agreements, auditLog, unitOfWork),
    },
    {
      provide: FindAgencyCrm,
      inject: [ORGANIZATION_REPOSITORY, CRM_AGREEMENT_REPOSITORY],
      useFactory: (organizations: OrganizationRepository, agreements: CrmAgreementRepository) =>
        new FindAgencyCrm(organizations, agreements),
    },
    {
      provide: UpdateAgencyCrm,
      inject: [ORGANIZATION_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new UpdateAgencyCrm(organizations, auditLog, unitOfWork),
    },
    {
      provide: SaveCrmAgreement,
      inject: [...agreementPorts, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, agreements: CrmAgreementRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new SaveCrmAgreement(organizations, agreements, auditLog, unitOfWork),
    },
    {
      provide: ConvertCrmToAgency,
      inject: [...onboardingPorts, UNIT_OF_WORK],
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new ConvertCrmToAgency(organizations, memberships, auditLog, unitOfWork),
    },
    {
      provide: GetCrmAgreement,
      inject: [CRM_AGREEMENT_REPOSITORY],
      useFactory: (agreements: CrmAgreementRepository) => new GetCrmAgreement(agreements),
    },
    {
      provide: ListMyWorkspaces,
      inject: repositoriesWithLastContext,
      useFactory: (organizations: OrganizationRepository, memberships: MembershipRepository, lastContexts: LastContextRepository) =>
        new ListMyWorkspaces(organizations, memberships, lastContexts),
    },
    {
      provide: SaveLastContext,
      inject: [...repositoriesWithLastContext, UNIT_OF_WORK],
      useFactory: (
        organizations: OrganizationRepository,
        memberships: MembershipRepository,
        lastContexts: LastContextRepository,
        unitOfWork: UnitOfWork,
      ) => new SaveLastContext(organizations, memberships, lastContexts, unitOfWork),
    },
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
export class OrganizationsModule {}
