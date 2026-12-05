import type { NotificationPage, NotificationSettings } from '@hagalecrm/shared'
import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationsKeys } from '@/modules/notifications/hooks/notifications.queries'
import { notificationsService } from '@/modules/notifications/services/notifications.service'

type ListData = InfiniteData<NotificationPage, string | null>

function markInList(data: ListData | undefined, isTarget: (id: string) => boolean): ListData | undefined {
  if (!data) return data
  const readAt = new Date().toISOString()
  const pages = data.pages.map((page) => ({
    ...page,
    items: page.items.map((item) => (isTarget(item.id) && !item.readAt ? { ...item, readAt } : item)),
  }))
  return { ...data, pages }
}

function useOptimisticRead() {
  const queryClient = useQueryClient()

  return async (isTarget: (id: string) => boolean, unreadDelta: (count: number) => number) => {
    await queryClient.cancelQueries({ queryKey: notificationsKeys.all })
    const previousList = queryClient.getQueryData<ListData>(notificationsKeys.list)
    const previousCount = queryClient.getQueryData<number>(notificationsKeys.unread)
    queryClient.setQueryData<ListData>(notificationsKeys.list, (data) => markInList(data, isTarget))
    queryClient.setQueryData<number>(notificationsKeys.unread, (count) => (count === undefined ? count : Math.max(0, unreadDelta(count))))
    return { previousList, previousCount }
  }
}

function useRollback() {
  const queryClient = useQueryClient()

  return (context: { previousList?: ListData; previousCount?: number } | undefined) => {
    queryClient.setQueryData(notificationsKeys.list, context?.previousList)
    queryClient.setQueryData(notificationsKeys.unread, context?.previousCount)
  }
}

export function useMarkNotificationRead() {
  const markOptimistically = useOptimisticRead()
  const rollback = useRollback()

  return useMutation({
    mutationFn: (notificationId: string) => notificationsService.markRead(notificationId),
    onMutate: (notificationId) =>
      markOptimistically(
        (id) => id === notificationId,
        (count) => count - 1,
      ),
    onError: (_error, _id, context) => rollback(context),
  })
}

export function useMarkAllNotificationsRead() {
  const markOptimistically = useOptimisticRead()
  const rollback = useRollback()

  return useMutation({
    mutationFn: notificationsService.markAllRead,
    onMutate: () =>
      markOptimistically(
        () => true,
        () => 0,
      ),
    onError: (_error, _variables, context) => rollback(context),
  })
}

export function useSaveNotificationSettings(crmId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (settings: NotificationSettings) => notificationsService.saveSettings(crmId, settings),
    onSuccess: (settings) => queryClient.setQueryData(notificationsKeys.settings(crmId), settings),
  })
}
