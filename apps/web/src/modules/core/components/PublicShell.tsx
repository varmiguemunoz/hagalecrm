import type { ReactNode } from 'react'
import { Link, Outlet } from 'react-router'
import { LocaleSwitch } from '@/modules/core/components/LocaleSwitch'
import { NavigationProgress } from '@/modules/core/components/NavigationProgress'
import { SkipToContentLink } from '@/modules/core/components/SkipToContentLink'
import { appConfig } from '@/modules/core/lib/app-config'

export function PublicShell({ headerAction }: { headerAction?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipToContentLink />
      <NavigationProgress />

      <header className="border-b border-line bg-surface px-4 sm:px-8">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4">
          <Link to="/" className="title-display rounded-ui text-xl">
            {appConfig.name}
          </Link>
          <div className="flex items-center gap-3">
            <LocaleSwitch />
            {headerAction}
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 px-4 py-10 outline-none sm:px-8 lg:py-16">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
