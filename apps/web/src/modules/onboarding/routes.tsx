import type { RouteObject } from 'react-router'
import { onboardingLoader } from '@/modules/onboarding/loaders/onboarding.loaders'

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
