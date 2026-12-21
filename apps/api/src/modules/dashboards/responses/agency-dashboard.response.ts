import type { AgencyCrmRow, AgencyDashboard } from '@hagalecrm/shared'
import type { AgencyDashboardService } from '@/modules/dashboards/services/agency-dashboard.service'
import { formatDiscardReasons, formatSeries } from '@/modules/dashboards/helpers/response-format.helper'

type AgencyDashboardResult = Awaited<ReturnType<AgencyDashboardService['get']>>

function toAgencyDashboard(result: AgencyDashboardResult): AgencyDashboard {
  return {
    from: result.period.from.toISOString(),
    to: result.period.to.toISOString(),
    timeZone: result.timeZone,
    granularity: result.granularity,
    crmCounts: result.crmCounts,
    monthlyRevenue: result.monthlyRevenue,
    totals: result.totals,
    firstContact: result.firstContact,
    series: formatSeries(result.series),
    bySource: result.bySource,
    byCampaign: result.byCampaign,
    discardReasons: formatDiscardReasons(result.discardReasons),
    crms: result.crms.map(toCrmRow),
    alerts: result.alerts,
  }
}

function toCrmRow({ crm, totals, guarantee, costs, lastLeadAt, intakeErrors }: AgencyDashboardResult['crms'][number]): AgencyCrmRow {
  return {
    crmId: crm.id,
    name: crm.name,
    status: crm.status,
    totals,
    guarantee,
    ...costs,
    lastLeadAt: lastLeadAt?.toISOString() ?? null,
    intakeErrors,
  }
}

export { toAgencyDashboard }
