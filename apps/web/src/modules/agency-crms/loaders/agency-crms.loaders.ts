import type { LoaderFunctionArgs } from 'react-router'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { queryClient } from '@/modules/core/lib/query-client'

export async function agencyCrmLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(agencyCrmsQueries.detail(params.agencyId ?? '', params.crmId ?? ''))
  return null
}

export async function clientAgreementLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(agencyCrmsQueries.clientAgreement(params.crmId ?? ''))
  return null
}
