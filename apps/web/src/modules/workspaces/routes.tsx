import type { RouteObject } from 'react-router'
import { entryLoader, meLoader } from '@/modules/workspaces/loaders/workspaces.loaders'

export const workspaceEntryRoute: RouteObject = { index: true, loader: entryLoader }

export const workspacePersonalRoutes: RouteObject[] = [
  {
    path: 'select-workspace',
    loader: meLoader,
    lazy: async () => {
      const { SelectWorkspacePage } = await import('@/modules/workspaces/pages/SelectWorkspacePage')
      return { Component: SelectWorkspacePage }
    },
  },
]
