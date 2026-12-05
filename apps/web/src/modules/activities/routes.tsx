import type { RouteObject } from 'react-router'

export const myTasksPages: RouteObject[] = [
  {
    path: 'tasks',
    lazy: async () => {
      const { MyTasksPage } = await import('@/modules/activities/pages/MyTasksPage')
      return { Component: MyTasksPage }
    },
  },
]
