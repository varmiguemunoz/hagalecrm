import { useClerk } from '@clerk/react'
import { LuDownload, LuLogOut, LuMessageCircle, LuUserRound } from 'react-icons/lu'
import { Link } from 'react-router'
import { authMessages } from '@/modules/auth/messages'
import { useT } from '@/modules/core/lib/i18n'

const ITEM_CLASSES =
  'flex min-h-11 w-full items-center gap-3 rounded-ui px-3 py-2 text-left text-sm font-semibold transition-colors hover:bg-sunken'

interface UserMenuPanelProps {
  name: string
  email: string | null
  onNavigate: () => void
  onOpenWhatsapp: () => void
}

export function UserMenuPanel({ name, email, onNavigate, onOpenWhatsapp }: UserMenuPanelProps) {
  const t = useT(authMessages)
  const clerk = useClerk()

  return (
    <>
      <div className="mb-1 border-b border-line px-3 py-2 text-sm wrap-anywhere">
        <p className="font-semibold">{name}</p>
        {email && email !== name && <p className="text-muted">{email}</p>}
      </div>
      <ul>
        <li>
          <Link to="/account" onClick={onNavigate} className={ITEM_CLASSES}>
            <LuUserRound aria-hidden className="size-4 shrink-0" />
            {t('account')}
          </Link>
        </li>
        <li>
          <button type="button" onClick={onOpenWhatsapp} className={ITEM_CLASSES}>
            <LuMessageCircle aria-hidden className="size-4 shrink-0" />
            {t('whatsappAlerts')}
          </button>
        </li>
        <li>
          <Link to="/account#install-app" onClick={onNavigate} className={ITEM_CLASSES}>
            <LuDownload aria-hidden className="size-4 shrink-0" />
            {t('installApp')}
          </Link>
        </li>
        <li>
          <button type="button" onClick={() => void clerk.signOut({ redirectUrl: '/sign-in' })} className={ITEM_CLASSES}>
            <LuLogOut aria-hidden className="size-4 shrink-0" />
            {t('signOut')}
          </button>
        </li>
      </ul>
    </>
  )
}
