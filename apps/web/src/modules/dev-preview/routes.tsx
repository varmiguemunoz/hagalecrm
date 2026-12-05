import type { RouteObject } from 'react-router'
import { agencyCrmsPages } from '@/modules/agency-crms'
import { Forbidden } from '@/modules/core/components/Forbidden'
import { myTasksPages } from '@/modules/activities'
import { capturePages } from '@/modules/capture'
import { directoryPages } from '@/modules/directory'
import { leadsPages } from '@/modules/leads'
import { agencyTeamPages, crmUsersPages } from '@/modules/team'
import { seedSampleWorkspaces } from '@/modules/dev-preview/lib/sample-workspaces'

const previewPages: RouteObject[] = [
  {
    path: 'dev/preview',
    lazy: async () => {
      const { DesignPreviewPage } = await import('@/modules/dev-preview/pages/DesignPreviewPage')
      return { Component: DesignPreviewPage }
    },
  },
  {
    path: 'dev/preview/select',
    loader: seedSampleWorkspaces,
    lazy: async () => {
      const { SampleSelectWorkspacePage } = await import('@/modules/dev-preview/pages/SampleWorkspacePages')
      return { Component: SampleSelectWorkspacePage }
    },
  },
  { path: 'dev/preview/forbidden', Component: Forbidden },
  {
    path: 'dev/preview/onboarding',
    lazy: async () => {
      const { OnboardingPage } = await import('@/modules/onboarding/pages/OnboardingPage')
      return { Component: OnboardingPage }
    },
  },
]

const withoutLoaders = (pages: RouteObject[]) => pages.map((page) => ({ ...page, loader: undefined }))
const agencyCrmsPreviewPages = withoutLoaders(agencyCrmsPages)

const previewShells: RouteObject[] = [
  {
    path: 'dev/preview/agency',
    loader: seedSampleWorkspaces,
    lazy: async () => {
      const { SampleAgencyShell } = await import('@/modules/dev-preview/layouts/SampleShellLayout')
      return { Component: SampleAgencyShell }
    },
    children: [
      {
        index: true,
        lazy: async () => {
          const { SampleAgencyPage } = await import('@/modules/dev-preview/pages/SampleWorkspacePages')
          return { Component: SampleAgencyPage }
        },
      },
      ...agencyCrmsPreviewPages,
      ...agencyTeamPages,
    ],
  },
  {
    path: 'dev/preview/crm',
    loader: seedSampleWorkspaces,
    lazy: async () => {
      const { SampleCrmShell } = await import('@/modules/dev-preview/layouts/SampleShellLayout')
      return { Component: SampleCrmShell }
    },
    children: [
      {
        index: true,
        lazy: async () => {
          const { SampleCrmPage } = await import('@/modules/dev-preview/pages/SampleWorkspacePages')
          return { Component: SampleCrmPage }
        },
      },
      {
        path: 'agreement',
        lazy: async () => {
          const { ClientAgreementPage } = await import('@/modules/agency-crms/pages/ClientAgreementPage')
          return { Component: ClientAgreementPage }
        },
      },
      ...crmUsersPages,
      ...withoutLoaders(leadsPages),
      ...myTasksPages,
      ...capturePages,
      ...withoutLoaders(directoryPages),
      {
        path: 'settings',
        lazy: async () => {
          const { CrmSettingsPage } = await import('@/modules/crm-settings/pages/CrmSettingsPage')
          return { Component: CrmSettingsPage }
        },
      },
    ],
  },
]

export const devPreviewRoutes = import.meta.env.DEV ? previewPages : []

export const devPreviewShellRoutes = import.meta.env.DEV ? previewShells : []
