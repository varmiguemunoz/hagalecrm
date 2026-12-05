import { Module } from '@nestjs/common'
import { GetAgencyDashboard, GetCrmDashboard } from '@/modules/dashboards/application/get-dashboards'
import type { SnapshotPorts } from '@/modules/dashboards/application/crm-snapshot'
import { DASHBOARD_SOURCES, type DashboardSources } from '@/modules/dashboards/domain/dashboard-sources'
import { INTAKE_EVENT_REPOSITORY, type IntakeEventRepository } from '@/modules/intake/domain/intake-event'
import { IntakeModule } from '@/modules/intake/infrastructure/intake.module'
import { LEAD_STATS, type LeadStats } from '@/modules/leads/domain/lead-stats'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { env } from '@/shared/infrastructure/config/env'
import { AgencyDashboardController, CrmDashboardController } from './http/dashboards.controller'
import { RepositoryDashboardSources } from './repository.dashboard-sources'

const SNAPSHOT_PORTS = Symbol('SnapshotPorts')

@Module({
  imports: [LeadsModule, IntakeModule, OrganizationsModule],
  controllers: [CrmDashboardController, AgencyDashboardController],
  providers: [
    {
      provide: DASHBOARD_SOURCES,
      inject: [ORGANIZATION_REPOSITORY, CRM_AGREEMENT_REPOSITORY, PIPELINE_STAGES, INTAKE_EVENT_REPOSITORY],
      useFactory: (
        organizations: OrganizationRepository,
        agreements: CrmAgreementRepository,
        stages: PipelineStages,
        intakeEvents: IntakeEventRepository,
      ) => new RepositoryDashboardSources({ organizations, agreements, stages, intakeEvents }),
    },
    {
      provide: SNAPSHOT_PORTS,
      inject: [LEAD_STATS, DASHBOARD_SOURCES],
      useFactory: (stats: LeadStats, sources: DashboardSources): SnapshotPorts => ({ stats, sources, timeZone: env.REPORT_TIMEZONE }),
    },
    { provide: GetCrmDashboard, inject: [SNAPSHOT_PORTS], useFactory: (ports: SnapshotPorts) => new GetCrmDashboard(ports) },
    { provide: GetAgencyDashboard, inject: [SNAPSHOT_PORTS], useFactory: (ports: SnapshotPorts) => new GetAgencyDashboard(ports) },
  ],
})
export class DashboardsModule {}
