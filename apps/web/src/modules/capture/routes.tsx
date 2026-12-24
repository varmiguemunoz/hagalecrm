import type { RouteObject } from 'react-router'
import { CaptureAccess } from '@/modules/capture/components/CaptureAccess'

export const capturePages: RouteObject[] = [
  {
    Component: CaptureAccess,
    children: [
      {
        path: 'settings/import',
        lazy: async () => {
          const { ImportLeadsPage } = await import('@/modules/capture/pages/ImportLeadsPage')
          return { Component: ImportLeadsPage }
        },
      },
    ],
  },
]
