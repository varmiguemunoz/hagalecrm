import type { RouteObject } from 'react-router'
import { leadsLoader, leadLoader } from '@/modules/leads/loaders/leads.loaders'

export const leadsPages: RouteObject[] = [
  {
    path: 'pipeline',
    loader: leadsLoader,
    lazy: async () => {
      const { PipelinePage } = await import('@/modules/leads/pages/PipelinePage')
      return { Component: PipelinePage }
    },
  },
  {
    path: 'leads',
    loader: leadsLoader,
    lazy: async () => {
      const { LeadsPage } = await import('@/modules/leads/pages/LeadsPage')
      return { Component: LeadsPage }
    },
  },
  {
    path: 'leads/:leadId',
    loader: leadLoader,
    lazy: async () => {
      const { LeadDetailPage } = await import('@/modules/leads/pages/LeadDetailPage')
      return { Component: LeadDetailPage }
    },
  },
]
