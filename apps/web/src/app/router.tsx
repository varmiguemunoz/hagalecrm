import { createBrowserRouter, type RouteObject } from 'react-router'
import { agencyCrmsPages, clientAgreementPages } from '@/modules/agency-crms'
import { authPrivateRoutes, authPublicRoutes, requireAuth } from '@/modules/auth'
import { BootScreen } from '@/modules/core/components/BootScreen'
import { NotFound } from '@/modules/core/components/NotFound'
import { RouteError } from '@/modules/core/components/RouteError'
import { crmSettingsPages } from '@/modules/crm-settings'
import { leadsPages } from '@/modules/leads'
import { myTasksPages } from '@/modules/activities'
import { capturePages } from '@/modules/capture'
import { directoryPages } from '@/modules/directory'
import {
  AgencyWorkspaceLayout,
  CrmWorkspaceLayout,
  PersonalLayout,
  PrivateLayout,
  PublicLayout,
  RootErrorPage,
  WorkspaceErrorPage,
} from '@/modules/layouts'
import { onboardingRoutes } from '@/modules/onboarding'
import { agencyTeamPages, crmUsersPages, invitationRoutes } from '@/modules/team'
import { agencyLoader, crmLoader, workspaceEntryRoute, workspacePersonalRoutes } from '@/modules/workspaces'
import { agencyDashboardPages, crmDashboardPages } from '@/modules/dashboards'

const publicPages: RouteObject = {
  Component: PublicLayout,
  children: [
    {
      errorElement: <RouteError />,
      children: [...authPublicRoutes, ...invitationRoutes],
    },
    { path: '*', Component: NotFound },
  ],
}

const personalPages: RouteObject = {
  Component: PersonalLayout,
  children: [{ errorElement: <RouteError />, children: [...onboardingRoutes, ...workspacePersonalRoutes, ...authPrivateRoutes] }],
}

function withPageErrors(pages: RouteObject[]): RouteObject[] {
  return [{ errorElement: <RouteError />, children: pages }]
}

const privatePages: RouteObject = {
  middleware: [requireAuth],
  Component: PrivateLayout,
  children: [
    { ...workspaceEntryRoute, errorElement: <WorkspaceErrorPage /> },
    personalPages,
    {
      path: 'agency/:agencyId',
      loader: agencyLoader,
      Component: AgencyWorkspaceLayout,
      errorElement: <WorkspaceErrorPage />,
      children: withPageErrors([...agencyDashboardPages, ...agencyCrmsPages, ...agencyTeamPages]),
    },
    {
      path: 'crm/:crmId',
      loader: crmLoader,
      Component: CrmWorkspaceLayout,
      errorElement: <WorkspaceErrorPage />,
      children: withPageErrors([
        ...crmDashboardPages,
        ...leadsPages,
        ...myTasksPages,
        ...capturePages,
        ...directoryPages,
        ...clientAgreementPages,
        ...crmUsersPages,
        ...crmSettingsPages,
      ]),
    },
  ],
}

export const router = createBrowserRouter([
  {
    HydrateFallback: BootScreen,
    errorElement: <RootErrorPage />,
    children: [publicPages, privatePages],
  },
])
