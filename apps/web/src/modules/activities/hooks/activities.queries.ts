import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'
import { activitiesService } from '@/modules/activities/services/activities.service'
import type { TaskFilter } from '@/modules/activities/types/activities.types'

export const activitiesKeys = {
  all: (crmId: string) => ['activities', crmId] as const,
  timeline: (crmId: string, leadId: string) => ['activities', crmId, 'timeline', leadId] as const,
  tasks: (crmId: string) => ['activities', crmId, 'tasks'] as const,
  recent: (crmId: string) => ['activities', crmId, 'recent'] as const,
}

export const activitiesQueries = {
  timeline: (crmId: string, leadId: string) =>
    infiniteQueryOptions({
      queryKey: activitiesKeys.timeline(crmId, leadId),
      queryFn: ({ pageParam }) => activitiesService.timeline(crmId, leadId, pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }),

  recent: (crmId: string) =>
    infiniteQueryOptions({
      queryKey: activitiesKeys.recent(crmId),
      queryFn: ({ pageParam }) => activitiesService.recent(crmId, pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }),

  tasks: (crmId: string, filter: TaskFilter) =>
    queryOptions({
      queryKey: [...activitiesKeys.tasks(crmId), filter],
      queryFn: () => activitiesService.tasks(crmId, filter),
      placeholderData: keepPreviousData,
    }),
}
