import type { RouteObject } from 'react-router'

export const crmSettingsPages: RouteObject[] = [
  {
    path: 'settings',
    lazy: async () => {
      const { CrmSettingsPage } = await import('@/modules/crm-settings/pages/CrmSettingsPage')
      return { Component: CrmSettingsPage }
    },
  },
]
