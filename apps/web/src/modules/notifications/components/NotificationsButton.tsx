import { useQuery } from '@tanstack/react-query'
import { type ComponentType, useState } from 'react'
import { LuBell } from 'react-icons/lu'
import { Drawer } from '@/modules/core/components/Drawer'
import { useT } from '@/modules/core/lib/i18n'
import { NotificationsPanel } from '@/modules/notifications/components/NotificationsPanel'
import { notificationsQueries } from '@/modules/notifications/hooks/notifications.queries'
import { notificationsMessages } from '@/modules/notifications/messages'

const MAX_BADGE = 9

interface NotificationsButtonProps {
  Footer?: ComponentType<{ onNavigate: () => void }>
}

export function NotificationsButton({ Footer }: NotificationsButtonProps) {
  const t = useT(notificationsMessages)
  const [isOpen, setIsOpen] = useState(false)
  const unread = useQuery(notificationsQueries.unreadCount()).data ?? 0
  const label = unread > 0 ? t('openWithUnread', { count: unread }) : t('open')

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center gap-3 rounded-ui px-2 py-1.5 text-sm font-medium text-rail-ink hover:bg-rail-raised"
      >
        <span className="relative grid size-7 place-items-center">
          <LuBell aria-hidden className="size-5" />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.625rem] leading-4 font-bold text-accent-ink"
            >
              {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
            </span>
          )}
        </span>
        {t('open')}
      </button>
      <Drawer isOpen={isOpen} onClose={() => setIsOpen(false)} label={t('title')} size="wide">
        {isOpen && <NotificationsPanel onClose={() => setIsOpen(false)} Footer={Footer} />}
      </Drawer>
    </>
  )
}
