import type { RouteObject } from 'react-router'

export const authPublicRoutes: RouteObject[] = [
  {
    path: 'sign-in/*',
    lazy: async () => {
      const { SignInPage } = await import('@/modules/auth/pages/SignInPage')
      return { Component: SignInPage }
    },
  },
  {
    path: 'sign-up/*',
    lazy: async () => {
      const { SignUpPage } = await import('@/modules/auth/pages/SignUpPage')
      return { Component: SignUpPage }
    },
  },
]

export const authPrivateRoutes: RouteObject[] = [
  {
    path: 'account/*',
    lazy: async () => {
      const { AccountPage } = await import('@/modules/auth/pages/AccountPage')
      return { Component: AccountPage }
    },
  },
]
