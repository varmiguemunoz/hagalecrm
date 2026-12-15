import { Inject, Injectable } from '@nestjs/common'
import { DASHBOARD_SOURCES, type DashboardSources } from '@/modules/dashboards/ports/dashboard-sources'
import { LEAD_STATS, type LeadStats } from '@/modules/leads'
import { REPORT_TIME_ZONE } from '@/core/time/report-time-zone'
import { firstContactStats } from '@/modules/dashboards/domain/dashboard-math'
import { crmSnapshot, type DashboardRequest, scopeOf, type SnapshotPorts } from '@/modules/dashboards/application/crm-snapshot'
import { DomainError } from '@/core/errors/domain-error'

@Injectable()
export class GetCrmDashboard {
  constructor(
    @Inject(LEAD_STATS) private readonly stats: LeadStats,
    @Inject(DASHBOARD_SOURCES) private readonly sources: DashboardSources,
    @Inject(REPORT_TIME_ZONE) private readonly timeZone: string,
  ) {}

  private get ports(): SnapshotPorts {
    return { stats: this.stats, sources: this.sources, timeZone: this.timeZone }
  }

  async execute(crmId: string, request: DashboardRequest) {
    const crm = await this.ports.sources.crm(crmId)
    if (!crm) throw new DomainError('NOT_FOUND', 'CRM not found')

    const scope = scopeOf(request, this.ports.timeZone)
    const [snapshot, stages, openByStage] = await Promise.all([
      crmSnapshot(this.ports, crm, scope),
      this.ports.sources.stages(crmId),
      this.ports.stats.openByStage(crmId),
    ])
    const openCounts = new Map(openByStage.map(({ key, count }) => [key, count]))
    const byStage = stages.map((stage) => ({ stageId: stage.id, name: stage.name, count: openCounts.get(stage.id) ?? 0 }))

    return { ...scope, snapshot, byStage, firstContact: firstContactStats(snapshot.minutes) }
  }
}
