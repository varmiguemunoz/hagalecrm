import type { LoaderFunctionArgs } from 'react-router'
import { queryClient } from '@/modules/core/lib/query-client'
import { directoryQueries } from '@/modules/directory/hooks/directory.queries'

export async function contactLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(directoryQueries.contact(params.crmId ?? '', params.contactId ?? ''))
  return null
}

export async function companyLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(directoryQueries.company(params.crmId ?? '', params.companyId ?? ''))
  return null
}
