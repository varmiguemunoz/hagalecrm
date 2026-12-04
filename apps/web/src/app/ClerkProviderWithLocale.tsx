import { ClerkProvider } from '@clerk/react'
import { type ReactNode, use } from 'react'
import { router } from '@/app/router'
import { clerkAppearance } from '@/modules/auth'
import { env } from '@/modules/core/lib/env'
import { useLocale } from '@/modules/core/lib/i18n'

let spanishTranslation: Promise<typeof import('@clerk/localizations/es-ES').esES> | undefined

function loadSpanishTranslation() {
  spanishTranslation ??= import('@clerk/localizations/es-ES').then((module) => module.esES)
  return spanishTranslation
}

export function ClerkProviderWithLocale({ children }: { children: ReactNode }) {
  const { locale } = useLocale()
  const localization = locale === 'es' ? use(loadSpanishTranslation()) : undefined

  return (
    <ClerkProvider
      publishableKey={env.VITE_CLERK_PUBLISHABLE_KEY}
      localization={localization}
      appearance={clerkAppearance}
      routerPush={(path) => router.navigate(path)}
      routerReplace={(path) => router.navigate(path, { replace: true })}
      afterSignOutUrl="/sign-in"
    >
      {children}
    </ClerkProvider>
  )
}
