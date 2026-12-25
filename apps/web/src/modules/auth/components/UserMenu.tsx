import { useUser } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { UserMenuPanel } from '@/modules/auth/components/UserMenuPanel'
import { WhatsappAlertsModal } from '@/modules/auth/components/WhatsappAlertsModal'
import { authQueries } from '@/modules/auth/hooks/auth.queries'
import { authMessages } from '@/modules/auth/messages'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'

const ON_PAPER_CLASSES = 'text-ink hover:bg-sunken'
const ON_RAIL_CLASSES = 'w-full text-rail-ink hover:bg-rail-raised'

export function UserMenu({ onRail = false }: { onRail?: boolean }) {
  const t = useT(authMessages)
  const { user } = useUser()
  const { data: me } = useQuery(authQueries.me())
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false)
  const email = user?.primaryEmailAddress?.emailAddress ?? null
  const name = user?.fullName || email || t('account')

  const closePanel = () => panelRef.current?.hidePopover()
  const openWhatsapp = () => {
    closePanel()
    setIsWhatsappOpen(true)
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={panelId}
        className={cn(
          'flex min-h-11 min-w-0 items-center gap-3 rounded-ui px-2 py-1.5 text-left text-sm font-medium transition-colors',
          onRail ? ON_RAIL_CLASSES : ON_PAPER_CLASSES,
        )}
      >
        {user ? (
          <img src={user.imageUrl} alt="" width={28} height={28} className="size-7 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="skeleton size-7 shrink-0 rounded-full" />
        )}
        <span className={cn('truncate', !onRail && 'max-sm:sr-only')}>{name}</span>
        <span className="sr-only">{t('userMenu')}</span>
      </button>

      <div
        id={panelId}
        ref={panelRef}
        popover="auto"
        aria-label={t('userMenu')}
        className={cn(
          'anchored-popover w-[min(17rem,calc(100vw-2rem))] rounded-ui border border-line-strong bg-surface p-1 text-ink',
          onRail && 'anchored-popover-upward',
        )}
      >
        <UserMenuPanel name={name} email={email} onNavigate={closePanel} onOpenWhatsapp={openWhatsapp} />
      </div>
      <WhatsappAlertsModal isOpen={isWhatsappOpen} phone={me?.user.phone ?? null} onClose={() => setIsWhatsappOpen(false)} />
    </>
  )
}
