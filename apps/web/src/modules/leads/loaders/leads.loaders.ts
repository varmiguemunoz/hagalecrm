import type { LoaderFunctionArgs } from 'react-router'
import { queryClient } from '@/modules/core/lib/query-client'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'

function loadDirectory(crmId: string) {
  return Promise.all([queryClient.ensureQueryData(leadsQueries.people(crmId)), queryClient.ensureQueryData(leadsQueries.stages(crmId))])
}

export async function leadsLoader({ params }: LoaderFunctionArgs) {
  await loadDirectory(params.crmId ?? '')
  return null
}

export async function leadLoader({ params }: LoaderFunctionArgs) {
  const crmId = params.crmId ?? ''
  await Promise.all([queryClient.ensureQueryData(leadsQueries.detail(crmId, params.leadId ?? '')), loadDirectory(crmId)])
  return null
}
