import type { RouteObject } from 'react-router'

export const tasksPages: RouteObject[] = [
  {
    path: 'tasks',
    lazy: async () => {
      const { TasksPage } = await import('@/modules/activities/pages/TasksPage')
      return { Component: TasksPage }
    },
  },
]
