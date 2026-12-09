import { redirect } from 'react-router'
import { authQueries } from '@/modules/auth'
import { queryClient } from '@/modules/core/lib/query-client'

export async function onboardingLoader() {
  const me = await queryClient.fetchQuery({ ...authQueries.me(), staleTime: 0 })
  return me.memberships.length > 0 ? redirect('/') : null
}
