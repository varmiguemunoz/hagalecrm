import { useState } from 'react'
import { LuMenu } from 'react-icons/lu'
import { Drawer } from '@/modules/core/components/Drawer'
import { AppName } from '@/modules/core/components/shell/AppName'
import type { ShellProps } from '@/modules/core/components/shell/types'
import { VerticalNavigation } from '@/modules/core/components/shell/VerticalNavigation'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function MobileHeader(props: ShellProps) {
  const t = useT(coreMessages)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <>
      <header data-surface="rail" className="flex h-14 items-center justify-between bg-rail px-4 text-rail-ink lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <AppName isCompact />
          {props.workspaceName && <p className="truncate text-sm font-semibold">{props.workspaceName}</p>}
        </div>
        <button
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-label={t('openMenu')}
          aria-expanded={isMenuOpen}
          className="-mr-2 rounded-ui p-2 hover:bg-rail-raised"
        >
          <LuMenu aria-hidden className="size-6" />
        </button>
      </header>

      <Drawer side="left" label={t('navigation')} isOpen={isMenuOpen} onClose={closeMenu}>
        <VerticalNavigation {...props} onNavigate={closeMenu} />
      </Drawer>
    </>
  )
}
