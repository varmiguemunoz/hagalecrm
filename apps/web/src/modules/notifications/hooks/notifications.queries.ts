import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { notificationsService } from '@/modules/notifications/services/notifications.service'

const POLL_EVERY_MINUTE = 60_000

export const notificationsKeys = {
  all: ['notifications'] as const,
  list: ['notifications', 'list'] as const,
  unread: ['notifications', 'unread'] as const,
  settings: (crmId: string) => ['notification-settings', crmId] as const,
}

export const notificationsQueries = {
  unreadCount: () =>
    queryOptions({
      queryKey: notificationsKeys.unread,
      queryFn: notificationsService.unreadCount,
      refetchInterval: POLL_EVERY_MINUTE,
      refetchIntervalInBackground: false,
    }),

  list: () =>
    infiniteQueryOptions({
      queryKey: notificationsKeys.list,
      queryFn: ({ pageParam }) => notificationsService.list(pageParam),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }),

  settings: (crmId: string) =>
    queryOptions({ queryKey: notificationsKeys.settings(crmId), queryFn: () => notificationsService.settings(crmId) }),
}
