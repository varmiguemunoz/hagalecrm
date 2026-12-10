import type { Notification } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { formatDateTime } from '@/modules/core/lib/format'
import { describeNotification } from '@/modules/notifications/lib/describe-notification'
import { notificationsMessages } from '@/modules/notifications/messages'

export function NotificationItem({ notification, onOpen }: { notification: Notification; onOpen: (notification: Notification) => void }) {
  const t = useT(notificationsMessages)
  const { locale } = useLocale()
  const isUnread = notification.readAt === null

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className={cn('flex w-full gap-3 px-5 py-3 text-left hover:bg-sunken', isUnread && 'bg-accent/5')}
      >
        <span aria-hidden className={cn('mt-2 size-2 shrink-0 rounded-full', isUnread ? 'bg-accent' : 'bg-transparent')} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className={cn('text-sm', isUnread && 'font-semibold')}>
            {isUnread && <span className="sr-only">{t('unread')}: </span>}
            {describeNotification(notification, t)}
          </span>
          <span className="text-xs text-muted">
            {notification.params.crmName} · {formatDateTime(notification.createdAt, locale)}
          </span>
        </span>
      </button>
    </li>
  )
}
