import type { ActivityTimeline, TaskStatus } from '@hagalecrm/shared'
import type { InfiniteData } from '@tanstack/react-query'
import type { activitiesMessages } from '@/modules/activities/messages'

export interface Draft {
  body: string
  title: string
  dueAt: string
  assigneeId: string
}

export type TimelineData = InfiniteData<ActivityTimeline, string | null>

export type MessageKey = keyof (typeof activitiesMessages)['es']

export type Translate = (key: MessageKey, values?: Record<string, string | number>) => string

export type NameOf = (userId: string) => string

export interface TaskFilter {
  status: TaskStatus
  page: number
  pageSize: number
}
