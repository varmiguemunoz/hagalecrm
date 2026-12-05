import type { LoaderFunctionArgs, RouteObject } from 'react-router'
import { queryClient } from '@/modules/core/lib/query-client'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'

function loadDirectory(crmId: string) {
  return Promise.all([queryClient.ensureQueryData(leadsQueries.people(crmId)), queryClient.ensureQueryData(leadsQueries.stages(crmId))])
}

async function leadsLoader({ params }: LoaderFunctionArgs) {
  await loadDirectory(params.crmId ?? '')
  return null
}

async function leadLoader({ params }: LoaderFunctionArgs) {
  const crmId = params.crmId ?? ''
  await Promise.all([queryClient.ensureQueryData(leadsQueries.detail(crmId, params.leadId ?? '')), loadDirectory(crmId)])
  return null
}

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
