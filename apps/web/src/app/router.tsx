import { createBrowserRouter, type RouteObject } from 'react-router'
import { PrivateLayout } from '@/app/layouts/PrivateLayout'
import { PublicLayout } from '@/app/layouts/PublicLayout'
import { RootErrorPage } from '@/app/layouts/RootErrorPage'
import { authPrivateRoutes, authPublicRoutes, requireAuth } from '@/modules/auth'
import { BootScreen } from '@/modules/core/components/BootScreen'
import { NotFound } from '@/modules/core/components/NotFound'
import { RouteError } from '@/modules/core/components/RouteError'
import { dashboardRoutes } from '@/modules/dashboard'

const publicPages: RouteObject = {
  Component: PublicLayout,
  children: [
    {
      errorElement: <RouteError />,
      children: authPublicRoutes,
    },
    { path: '*', Component: NotFound },
  ],
}

const privatePages: RouteObject = {
  middleware: [requireAuth],
  Component: PrivateLayout,
  children: [
    {
      errorElement: <RouteError />,
      children: [...dashboardRoutes, ...authPrivateRoutes],
    },
  ],
}

export const router = createBrowserRouter([
  {
    HydrateFallback: BootScreen,
    errorElement: <RootErrorPage />,
    children: [publicPages, privatePages],
  },
])
