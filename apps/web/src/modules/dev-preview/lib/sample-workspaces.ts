import type { AgencyCrmDetail, AgencyCrmPage, Me, SavedCrmAgreement, Team } from '@hagalecrm/shared'
import { QueryClient } from '@tanstack/react-query'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { authQueries } from '@/modules/auth'
import { sampleBoard, sampleLead1, sampleLeadPage, samplePeople, sampleStages } from '@/modules/dev-preview/lib/sample-crm-leads'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { sampleIntakeEvents, sampleWebhook } from '@/modules/dev-preview/lib/sample-intake'
import { directoryQueries } from '@/modules/directory/hooks/directory.queries'
import { notificationsQueries } from '@/modules/notifications/hooks/notifications.queries'
import { sampleNotifications } from '@/modules/dev-preview/lib/sample-notifications'
import { SAMPLE_COMPANY_ID, SAMPLE_CONTACT_ID, sampleCompanyDetail, sampleContactDetail } from '@/modules/dev-preview/lib/sample-directory'
import { samplePendingTasks, sampleTimeline } from '@/modules/dev-preview/lib/sample-activities'
import { dashboardsQueries, DEFAULT_PERIOD, periodRange } from '@/modules/dashboards'
import { sampleAgencyDashboard, sampleCrmDashboard } from '@/modules/dev-preview/lib/sample-dashboards'
import { DEFAULT_PAGE_SIZE } from '@/modules/core/lib/pagination'
import { teamQueries } from '@/modules/team/hooks/team.queries'
import type { CurrentWorkspace } from '@/modules/workspaces'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'

const SAMPLE_AGENCY_ID = '665f1a2b3c4d5e6f7a8b9c01'
const SAMPLE_CLIENT_CRM_ID = '665f1a2b3c4d5e6f7a8b9c11'
const SAMPLE_OWN_CRM_ID = '665f1a2b3c4d5e6f7a8b9c21'

export const previewQueryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } })

export const sampleAgency: CurrentWorkspace = {
  kind: 'agency',
  id: SAMPLE_AGENCY_ID,
  name: 'Agencia Faro',
  role: 'owner',
  parentAgencyId: null,
}

export const sampleClientCrm: CurrentWorkspace = {
  kind: 'crm',
  id: SAMPLE_CLIENT_CRM_ID,
  name: 'Clínica Dental Sonrisa',
  role: 'admin',
  parentAgencyId: SAMPLE_AGENCY_ID,
}

const sampleMe: Me = {
  user: { id: 'user_sample', email: 'ana@example.com', name: 'Ana Restrepo', imageUrl: null, createdAt: '2026-11-02T15:00:00.000Z' },
  memberships: [
    { organizationType: 'agency', organizationId: SAMPLE_AGENCY_ID, organizationName: 'Agencia Faro', role: 'owner' },
    {
      organizationType: 'crm',
      organizationId: SAMPLE_OWN_CRM_ID,
      organizationName: 'Panadería La Espiga',
      parentAgencyId: null,
      role: 'admin',
    },
  ],
  lastContext: null,
}

function sampleCrmSummary(id: string, name: string, status: 'active' | 'inactive', guaranteedLeadsPerMonth: number | null) {
  const agreement =
    guaranteedLeadsPerMonth === null
      ? null
      : { guaranteedLeadsPerMonth, monthlyPriceCents: guaranteedLeadsPerMonth * 3_600, currency: 'USD' as const }
  return { id, name, status, agreement, createdAt: '2026-11-02T15:00:00.000Z' }
}

const sampleClientCrms: AgencyCrmPage = {
  items: [
    sampleCrmSummary(SAMPLE_CLIENT_CRM_ID, 'Clínica Dental Sonrisa', 'active', 25),
    sampleCrmSummary('665f1a2b3c4d5e6f7a8b9c12', 'Constructora Prado', 'inactive', 15),
    sampleCrmSummary('665f1a2b3c4d5e6f7a8b9c13', 'Estética Lumen', 'active', 40),
    sampleCrmSummary('665f1a2b3c4d5e6f7a8b9c14', 'Inmobiliaria Altamar', 'active', 30),
    sampleCrmSummary('665f1a2b3c4d5e6f7a8b9c15', 'Taller Hermanos Ruiz', 'active', null),
  ],
  page: 1,
  pageSize: 20,
  total: 5,
}

const sampleAgreement: SavedCrmAgreement = {
  guaranteedLeadsPerMonth: 25,
  estimatedLeadsMin: 25,
  estimatedLeadsMax: 40,
  adSpendCents: 150_000,
  monthlyPriceCents: 90_000,
  currency: 'USD',
  startsOn: '2026-11-01',
  billingDay: 5,
  addOns: [{ name: 'Agente de llamadas', priceCents: 30_000 }],
  updatedAt: '2026-11-02T15:00:00.000Z',
}

const sampleCrmDetail: AgencyCrmDetail = {
  id: SAMPLE_CLIENT_CRM_ID,
  name: 'Clínica Dental Sonrisa',
  status: 'active',
  agreement: sampleAgreement,
  createdAt: '2026-11-02T15:00:00.000Z',
}

const sampleAgencyTeam: Team = {
  members: [
    {
      userId: 'user_sample',
      name: 'Ana Restrepo',
      email: 'ana@example.com',
      imageUrl: null,
      role: 'owner',
      source: 'direct',
      joinedAt: '2026-11-02T15:00:00.000Z',
    },
    {
      userId: 'user_camilo',
      name: 'Camilo Vélez',
      email: 'camilo@example.com',
      imageUrl: null,
      role: 'agency_admin',
      source: 'direct',
      joinedAt: '2026-11-10T15:00:00.000Z',
    },
  ],
  invitations: [
    {
      id: '665f1a2b3c4d5e6f7a8b9d01',
      email: 'laura@example.com',
      role: 'agency_admin',
      isExpired: false,
      expiresAt: '2026-12-18T15:00:00.000Z',
      createdAt: '2026-12-04T15:00:00.000Z',
    },
    {
      id: '665f1a2b3c4d5e6f7a8b9d02',
      email: 'jorge@example.com',
      role: 'owner',
      isExpired: true,
      expiresAt: '2026-11-20T15:00:00.000Z',
      createdAt: '2026-11-06T15:00:00.000Z',
    },
  ],
}

const sampleCrmTeam: Team = {
  members: [
    {
      userId: 'user_sample',
      name: 'Ana Restrepo',
      email: 'ana@example.com',
      imageUrl: null,
      role: 'owner',
      source: 'agency',
      joinedAt: '2026-11-02T15:00:00.000Z',
    },
    {
      userId: 'user_camilo',
      name: 'Camilo Vélez Restrepo de la Torre',
      email: 'camilo.velez.restrepo@agenciafaro.example',
      imageUrl: null,
      role: 'agency_admin',
      source: 'agency',
      joinedAt: '2026-11-10T15:00:00.000Z',
    },
    {
      userId: 'user_marta',
      name: 'Marta Gómez',
      email: 'marta@sonrisa.example',
      imageUrl: null,
      role: 'admin',
      source: 'direct',
      joinedAt: '2026-11-03T15:00:00.000Z',
    },
    {
      userId: 'user_pedro',
      name: 'Pedro Ríos',
      email: 'pedro@sonrisa.example',
      imageUrl: null,
      role: 'seller',
      source: 'direct',
      joinedAt: '2026-11-12T15:00:00.000Z',
    },
  ],
  invitations: [],
}

export const SAMPLE_CRM_PATH = `/dev/preview/agency/crms/${SAMPLE_CLIENT_CRM_ID}`

export function seedSampleWorkspaces() {
  const clientCrmsKey = workspacesQueries.agencyCrms(SAMPLE_AGENCY_ID, { search: '', page: 1 }).queryKey
  const agencyCrmListKey = agencyCrmsQueries.list(SAMPLE_AGENCY_ID, { search: '', page: 1, pageSize: DEFAULT_PAGE_SIZE }).queryKey

  previewQueryClient.setQueryData(authQueries.me().queryKey, sampleMe)
  previewQueryClient.setQueryData(clientCrmsKey, sampleClientCrms)
  previewQueryClient.setQueryData(agencyCrmListKey, sampleClientCrms)
  previewQueryClient.setQueryData(agencyCrmsQueries.detail(SAMPLE_AGENCY_ID, SAMPLE_CLIENT_CRM_ID).queryKey, sampleCrmDetail)
  previewQueryClient.setQueryData(agencyCrmsQueries.clientAgreement(SAMPLE_CLIENT_CRM_ID).queryKey, { agreement: sampleAgreement })
  previewQueryClient.setQueryData(teamQueries.team({ kind: 'agency', id: SAMPLE_AGENCY_ID }).queryKey, sampleAgencyTeam)
  previewQueryClient.setQueryData(teamQueries.team({ kind: 'crm', id: SAMPLE_CLIENT_CRM_ID }).queryKey, sampleCrmTeam)
  seedSampleLeads()
  return null
}

function seedSampleLeads() {
  const firstPage = { search: '', page: 1, pageSize: DEFAULT_PAGE_SIZE, stageId: '', ownerId: '', status: '' }
  previewQueryClient.setQueryData(leadsQueries.list(SAMPLE_CLIENT_CRM_ID, firstPage).queryKey, sampleLeadPage)
  previewQueryClient.setQueryData(leadsQueries.detail(SAMPLE_CLIENT_CRM_ID, sampleLead1.id).queryKey, sampleLead1)
  previewQueryClient.setQueryData(leadsQueries.people(SAMPLE_CLIENT_CRM_ID).queryKey, samplePeople)
  previewQueryClient.setQueryData(leadsQueries.stages(SAMPLE_CLIENT_CRM_ID).queryKey, sampleStages)
  previewQueryClient.setQueryData(activitiesQueries.timeline(SAMPLE_CLIENT_CRM_ID, sampleLead1.id).queryKey, {
    pages: [sampleTimeline],
    pageParams: [null],
  })
  previewQueryClient.setQueryData(
    activitiesQueries.myTasks(SAMPLE_CLIENT_CRM_ID, { status: 'pending', page: 1, pageSize: DEFAULT_PAGE_SIZE }).queryKey,
    samplePendingTasks,
  )
  previewQueryClient.setQueryData(
    captureQueries.events(SAMPLE_CLIENT_CRM_ID, { status: '', page: 1, pageSize: DEFAULT_PAGE_SIZE }).queryKey,
    sampleIntakeEvents,
  )
  previewQueryClient.setQueryData(captureQueries.webhook(SAMPLE_CLIENT_CRM_ID).queryKey, sampleWebhook)
  previewQueryClient.setQueryData(directoryQueries.contact(SAMPLE_CLIENT_CRM_ID, SAMPLE_CONTACT_ID).queryKey, sampleContactDetail)
  previewQueryClient.setQueryData(directoryQueries.company(SAMPLE_CLIENT_CRM_ID, SAMPLE_COMPANY_ID).queryKey, sampleCompanyDetail)
  previewQueryClient.setQueryData(
    activitiesQueries.leadsTimeline(
      SAMPLE_CLIENT_CRM_ID,
      sampleContactDetail.leads.map((lead) => lead.id),
    ).queryKey,
    {
      pages: [sampleTimeline],
      pageParams: [null],
    },
  )
  previewQueryClient.setQueryData(notificationsQueries.unreadCount().queryKey, 2)
  previewQueryClient.setQueryData(notificationsQueries.list().queryKey, { pages: [sampleNotifications], pageParams: [null] })
  previewQueryClient.setQueryData(leadsQueries.board(SAMPLE_CLIENT_CRM_ID, { search: '', ownerId: '' }).queryKey, sampleBoard)
  seedSampleDashboards()
}

function seedSampleDashboards() {
  const period = periodRange(DEFAULT_PERIOD, new Date())
  const stageIds = sampleStages.map((stage) => stage.id)
  const crmDashboard = sampleCrmDashboard(SAMPLE_CLIENT_CRM_ID, stageIds, period.from, period.to)
  previewQueryClient.setQueryData(dashboardsQueries.crm(SAMPLE_CLIENT_CRM_ID, period).queryKey, crmDashboard)
  previewQueryClient.setQueryData(
    dashboardsQueries.agency(SAMPLE_AGENCY_ID, period).queryKey,
    sampleAgencyDashboard(SAMPLE_CLIENT_CRM_ID, period.from, period.to),
  )
  previewQueryClient.setQueryData(activitiesQueries.recent(SAMPLE_CLIENT_CRM_ID).queryKey, { pages: [sampleTimeline], pageParams: [null] })
}
