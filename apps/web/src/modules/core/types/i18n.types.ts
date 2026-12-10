import type { z } from 'zod'
import type { appConfigSchema } from '@/modules/core/lib/app-config'

export type Locale = z.infer<typeof appConfigSchema>['defaultLocale']

export type Messages<Key extends string> = Record<Key, string>

export type Dictionary<Key extends string> = Record<Locale, Messages<Key>>

export interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
}
