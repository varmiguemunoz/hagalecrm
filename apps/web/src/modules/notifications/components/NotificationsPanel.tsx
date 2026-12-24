import type { Notification } from '@hagalecrm/shared'
import { useInfiniteQuery } from '@tanstack/react-query'
import type { ComponentType } from 'react'
import { LuCheckCheck, LuRotateCcw, LuX } from 'react-icons/lu'
import { useNavigate } from 'react-router'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { useMarkAllNotificationsRead, useMarkNotificationRead } from '@/modules/notifications/hooks/notifications.mutations'
import { notificationsQueries } from '@/modules/notifications/hooks/notifications.queries'
import { notificationsMessages } from '@/modules/notifications/messages'
import { NotificationItem } from '@/modules/notifications/components/NotificationItem'

interface NotificationsPanelProps {
  onClose: () => void
  Footer?: ComponentType<{ onNavigate: () => void }>
}

export function NotificationsPanel({ onClose, Footer }: NotificationsPanelProps) {
  const t = useT(notificationsMessages)
  const navigate = useNavigate()
  const notifications = useInfiniteQuery(notificationsQueries.list())
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const items = notifications.data?.pages.flatMap((page) => page.items) ?? []
  const hasUnread = items.some((item) => item.readAt === null)

  const open = (notification: Notification) => {
    if (notification.readAt === null) markRead.mutate(notification.id)
    onClose()
    void navigate(notification.link)
  }

  return (
    <div className="flex h-full flex-col border-l border-line bg-surface">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="title-display text-section-title">{t('title')}</h2>
        <Button variant="ghost" size="sm" aria-label={t('close')} icon={<LuX aria-hidden />} onClick={onClose} />
      </header>
      {hasUnread && (
        <div className="border-b border-line px-5 py-2">
          <Button variant="ghost" size="sm" icon={<LuCheckCheck aria-hidden />} onClick={() => markAllRead.mutate()}>
            {t('markAllRead')}
          </Button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {notifications.isPending && (
          <div className="flex flex-col gap-3 p-5">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        )}
        {notifications.isError && !notifications.data && (
          <div role="alert" className="flex flex-col items-start gap-3 p-5 text-danger">
            {t('loadFailed')}
            <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={() => notifications.refetch()}>
              {t('retry')}
            </Button>
          </div>
        )}
        {notifications.data && items.length === 0 && <p className="p-5 text-muted">{t('empty')}</p>}
        {items.length > 0 && (
          <ul className="divide-y divide-line">
            {items.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onOpen={open} />
            ))}
          </ul>
        )}
        {notifications.hasNextPage && (
          <div className="p-5">
            <Button
              variant="secondary"
              size="sm"
              isLoading={notifications.isFetchingNextPage}
              onClick={() => notifications.fetchNextPage()}
            >
              {t('loadMore')}
            </Button>
          </div>
        )}
      </div>
      {Footer && (
        <div className="flex max-h-[45%] min-h-0 flex-col border-t border-line-strong bg-paper">
          <Footer onNavigate={onClose} />
        </div>
      )}
    </div>
  )
}
