import type { RouteObject } from 'react-router'

export const capturePages: RouteObject[] = [
  {
    path: 'capture',
    lazy: async () => {
      const { CapturePage } = await import('@/modules/capture/pages/CapturePage')
      return { Component: CapturePage }
    },
  },
  {
    path: 'capture/import',
    lazy: async () => {
      const { ImportLeadsPage } = await import('@/modules/capture/pages/ImportLeadsPage')
      return { Component: ImportLeadsPage }
    },
  },
]
