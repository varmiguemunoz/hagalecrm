import { AppName } from '@/modules/core/components/shell/AppName'
import { NavigationLink } from '@/modules/core/components/shell/NavigationLink'
import type { ShellProps } from '@/modules/core/types/shell.types'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

interface VerticalNavigationProps extends ShellProps {
  onNavigate?: () => void
}

export function VerticalNavigation({ navigationItems, account, workspace, onNavigate }: VerticalNavigationProps) {
  const t = useT(coreMessages)

  return (
    <div data-surface="rail" className="safe-area-block h-full overflow-y-auto overscroll-contain bg-rail text-rail-ink">
      <div className="flex min-h-full flex-col gap-8 px-4 py-6">
        <AppName onClick={onNavigate} />

        {workspace && <div className="flex flex-col gap-2">{workspace}</div>}

        <nav aria-label={t('navigation')} className="flex-1">
          <ul className="flex flex-col gap-1">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <NavigationLink item={item} onClick={onNavigate} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-2 border-t border-rail-raised pt-4">{account}</div>
      </div>
    </div>
  )
}
