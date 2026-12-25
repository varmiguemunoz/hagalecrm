import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import { LocaleSwitch } from '@/modules/core/components/LocaleSwitch'
import { NavigationProgress } from '@/modules/core/components/NavigationProgress'
import { AppName } from '@/modules/core/components/shell/AppName'
import { SkipToContentLink } from '@/modules/core/components/SkipToContentLink'

interface PublicShellProps {
  headerAction?: ReactNode
  children?: ReactNode
}

export function PublicShell({ headerAction, children }: PublicShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipToContentLink />
      <NavigationProgress />

      <header className="safe-area-top border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <AppName isCompactOnPhone />
          <div className="flex items-center gap-3">
            <LocaleSwitch />
            {headerAction}
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex flex-1 flex-col px-4 py-10 outline-none sm:px-8 lg:py-16">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">{children ?? <Outlet />}</div>
      </main>
    </div>
  )
}
