import type { AgencyDashboard, CrmDashboard, PeriodTotals, SeriesPoint } from '@hagalecrm/shared'

const DAY_MS = 24 * 60 * 60 * 1000
const SERIES_DAYS = 30
const TIME_ZONE = 'America/Bogota'
const RECEIVED_PATTERN = [3, 5, 2, 6, 4, 1, 0, 4, 7, 5, 3, 6, 2, 1, 5, 8, 4, 6, 3, 2, 0, 5, 6, 7, 4, 3, 5, 2, 6, 4]

function sampleSeries(to: Date): SeriesPoint[] {
  const start = to.getTime() - SERIES_DAYS * DAY_MS
  return RECEIVED_PATTERN.map((received, index) => ({
    bucket: new Date(start + index * DAY_MS).toISOString(),
    received,
    delivered: Math.max(received - (index % 4 === 0 ? 1 : 0), 0),
    won: index % 5 === 0 ? 1 : 0,
  }))
}

const crmTotals: PeriodTotals = {
  received: 124,
  delivered: 112,
  invalid: 7,
  duplicates: 5,
  contacted: 86,
  qualified: 31,
  won: 9,
  lost: 6,
  pending: 14,
  unattended: 6,
}

const sources = [
  { key: 'Facebook Ads', count: 68 },
  { key: 'Google Ads', count: 34 },
  { key: 'Referidos', count: 14 },
  { key: 'Sitio web', count: 8 },
]

const campaigns = [
  { key: 'Blanqueamiento diciembre', count: 52 },
  { key: 'Ortodoncia invisible', count: 41 },
  { key: 'Limpieza 2x1', count: 19 },
]

const discardReasons = [
  { key: 'invalid' as const, count: 7 },
  { key: 'duplicate' as const, count: 5 },
  { key: 'not_interested' as const, count: 4 },
  { key: 'unreachable' as const, count: 2 },
]

export function sampleCrmDashboard(crmId: string, stageIds: string[], from: string, to: string): CrmDashboard {
  const stageNames = ['Nuevo', 'Contactado', 'Calificado', 'Cita agendada']
  return {
    from,
    to,
    timeZone: TIME_ZONE,
    granularity: 'day',
    totals: crmTotals,
    firstContact: { medianMinutes: 12, within5Minutes: 38, within24Hours: 80, contacted: 86 },
    guarantee: { guaranteedLeadsPerMonth: 120, deliveredThisMonth: 18, projectedThisMonth: 135, expectedSoFar: 16, isBelowPace: false },
    series: sampleSeries(new Date(to)),
    byStatus: [
      { key: 'open', count: 89 },
      { key: 'won', count: 9 },
      { key: 'lost', count: 6 },
      { key: 'discarded', count: 20 },
    ],
    byStage: stageIds
      .slice(0, stageNames.length)
      .map((stageId, index) => ({ stageId, name: stageNames[index] ?? '', count: [14, 32, 25, 18][index] ?? 0 })),
    bySource: sources,
    byCampaign: campaigns,
    discardReasons,
    lastLeadAt: new Date(new Date(to).getTime() - 30 * 60 * 1000).toISOString(),
    intakeErrors: 1,
    alerts: [{ kind: 'unattended_leads', crmId, crmName: 'Clínica Dental Sonrisa', value: 6 }],
  }
}

function crmRow(crmId: string, name: string, delivered: number, guaranteed: number | null) {
  return {
    crmId,
    name,
    status: 'active' as const,
    totals: { ...crmTotals, delivered, received: delivered + 6, qualified: Math.round(delivered / 3), won: Math.round(delivered / 10) },
    guarantee:
      guaranteed === null
        ? null
        : {
            guaranteedLeadsPerMonth: guaranteed,
            deliveredThisMonth: delivered,
            projectedThisMonth: delivered * 2,
            expectedSoFar: guaranteed / 2,
            isBelowPace: delivered * 2 < guaranteed * 0.9,
          },
    costPerLeadCents: guaranteed === null ? null : 1_250,
    costPerQualifiedCents: guaranteed === null ? null : 3_900,
    currency: guaranteed === null ? null : ('USD' as const),
    lastLeadAt: null,
    intakeErrors: 0,
  }
}

export function sampleAgencyDashboard(crmId: string, from: string, to: string): AgencyDashboard {
  return {
    from,
    to,
    timeZone: TIME_ZONE,
    granularity: 'day',
    crmCounts: { total: 4, active: 3, paused: 1 },
    monthlyRevenue: [{ currency: 'USD', amountCents: 432_000 }],
    totals: { ...crmTotals, received: 268, delivered: 241, qualified: 63, won: 17 },
    firstContact: { medianMinutes: 18, within5Minutes: 61, within24Hours: 170, contacted: 190 },
    series: sampleSeries(new Date(to)).map((point) => ({ ...point, received: point.received * 2, delivered: point.delivered * 2 })),
    bySource: sources,
    byCampaign: campaigns,
    discardReasons,
    crms: [
      crmRow(crmId, 'Clínica Dental Sonrisa', 112, 120),
      crmRow('665f1a2b3c4d5e6f7a8b9c12', 'Taller Ruiz', 41, 100),
      crmRow('665f1a2b3c4d5e6f7a8b9c13', 'Inmobiliaria Norte', 88, null),
    ],
    alerts: [
      { kind: 'below_guarantee_pace', crmId: '665f1a2b3c4d5e6f7a8b9c12', crmName: 'Taller Ruiz', value: 41 },
      { kind: 'unattended_leads', crmId, crmName: 'Clínica Dental Sonrisa', value: 6 },
      { kind: 'intake_errors', crmId: '665f1a2b3c4d5e6f7a8b9c13', crmName: 'Inmobiliaria Norte', value: 7 },
    ],
  }
}
