import { UserButton } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuDownload, LuMessageCircle } from 'react-icons/lu'
import { WhatsappAlertsModal } from '@/modules/auth/components/WhatsappAlertsModal'
import { authQueries } from '@/modules/auth/hooks/auth.queries'
import { authMessages } from '@/modules/auth/messages'
import { useT } from '@/modules/core/lib/i18n'

const RAIL_STYLES = {
  rootBox: 'w-full min-w-0',
  userButtonTrigger: 'w-full min-w-0 justify-start rounded-ui px-2 py-1.5 hover:bg-rail-raised focus-visible:outline-rail-ink',
  userButtonBox: 'min-w-0 flex-row-reverse gap-3',
  userButtonOuterIdentifier: 'min-w-0 text-rail-ink text-sm font-medium truncate',
}

export function UserMenu() {
  const t = useT(authMessages)
  const { data: me } = useQuery(authQueries.me())
  const [isWhatsappOpen, setIsWhatsappOpen] = useState(false)

  return (
    <>
      <UserButton showName userProfileMode="navigation" userProfileUrl="/account" appearance={{ elements: RAIL_STYLES }}>
        <UserButton.MenuItems>
          <UserButton.Action
            label={t('whatsappAlerts')}
            labelIcon={<LuMessageCircle aria-hidden />}
            onClick={() => setIsWhatsappOpen(true)}
          />
          <UserButton.Link label={t('installApp')} labelIcon={<LuDownload aria-hidden />} href="/account#install-app" />
        </UserButton.MenuItems>
      </UserButton>
      <WhatsappAlertsModal isOpen={isWhatsappOpen} phone={me?.user.phone ?? null} onClose={() => setIsWhatsappOpen(false)} />
    </>
  )
}
