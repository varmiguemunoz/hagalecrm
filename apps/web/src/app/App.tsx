import { QueryClientProvider } from '@tanstack/react-query'
import { Suspense } from 'react'
import { RouterProvider } from 'react-router/dom'
import { ClerkProviderWithLocale } from '@/app/ClerkProviderWithLocale'
import { router } from '@/app/router'
import { useClearCacheWhenUserChanges } from '@/modules/auth'
import { AppToaster } from '@/modules/core/components/AppToaster'
import { BootScreen } from '@/modules/core/components/BootScreen'
import { I18nProvider } from '@/modules/core/lib/i18n'
import { queryClient } from '@/modules/core/lib/query-client'

export function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<BootScreen />}>
          <ClerkProviderWithLocale>
            <AppRouter />
          </ClerkProviderWithLocale>
        </Suspense>
        <AppToaster />
      </QueryClientProvider>
    </I18nProvider>
  )
}

function AppRouter() {
  useClearCacheWhenUserChanges()
  return <RouterProvider router={router} />
}
