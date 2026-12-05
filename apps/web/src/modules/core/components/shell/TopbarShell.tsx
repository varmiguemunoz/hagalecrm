import { AppName } from '@/modules/core/components/shell/AppName'
import { MainContent } from '@/modules/core/components/shell/MainContent'
import { MobileHeader } from '@/modules/core/components/shell/MobileHeader'
import { NavigationLink } from '@/modules/core/components/shell/NavigationLink'
import type { ShellProps } from '@/modules/core/components/shell/types'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function TopbarShell(props: ShellProps) {
  const t = useT(coreMessages)
  const { navigationItems, account, workspace } = props

  return (
    <div className="min-h-dvh">
      <header data-surface="rail" className="hidden bg-rail px-12 text-rail-ink lg:block">
        <div className="mx-auto flex h-24 max-w-6xl items-center gap-10">
          <AppName />
          {workspace && <div className="flex items-center gap-2">{workspace}</div>}

          <nav aria-label={t('navigation')} className="flex-1">
            <ul className="flex items-center gap-1">
              {navigationItems.map((item) => (
                <li key={item.path}>
                  <NavigationLink item={item} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4">{account}</div>
        </div>
      </header>

      <MobileHeader {...props} />
      <MainContent />
    </div>
  )
}
