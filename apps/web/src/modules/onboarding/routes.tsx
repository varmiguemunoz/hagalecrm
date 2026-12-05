import { type RouteObject, redirect } from 'react-router'
import { authQueries } from '@/modules/auth'
import { queryClient } from '@/modules/core/lib/query-client'

async function onboardingLoader() {
  const me = await queryClient.fetchQuery({ ...authQueries.me(), staleTime: 0 })
  return me.memberships.length > 0 ? redirect('/') : null
}

export const onboardingRoutes: RouteObject[] = [
  {
    path: 'onboarding',
    loader: onboardingLoader,
    lazy: async () => {
      const { OnboardingPage } = await import('@/modules/onboarding/pages/OnboardingPage')
      return { Component: OnboardingPage }
    },
  },
]
