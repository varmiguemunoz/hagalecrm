import type { RouteObject } from 'react-router'

export const agencyDashboardPages: RouteObject[] = [
  {
    index: true,
    lazy: async () => {
      const { AgencyDashboardPage } = await import('@/modules/dashboards/pages/AgencyDashboardPage')
      return { Component: AgencyDashboardPage }
    },
  },
]

export const crmDashboardPages: RouteObject[] = [
  {
    index: true,
    lazy: async () => {
      const { CrmDashboardPage } = await import('@/modules/dashboards/pages/CrmDashboardPage')
      return { Component: CrmDashboardPage }
    },
  },
]
