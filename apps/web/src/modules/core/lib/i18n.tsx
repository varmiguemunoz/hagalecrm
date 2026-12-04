import { createContext, type ReactNode, startTransition, use, useEffect, useState } from 'react'
import { appConfig, type Locale } from '@/modules/core/lib/app-config'

export type { Locale }

type Messages<Key extends string> = Record<Key, string>
export type Dictionary<Key extends string> = Record<Locale, Messages<Key>>

export function defineMessages<const Key extends string>(spanish: Messages<Key>, english: Messages<NoInfer<Key>>): Dictionary<Key> {
  return { es: spanish, en: english }
}

const LOCALE_COOKIE = 'locale'
const SUPPORTED_LOCALES: Locale[] = ['es', 'en']

function readLocaleCookie(): Locale | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=(es|en)`))
  return match ? (match[1] as Locale) : null
}

function readBrowserLocale(): Locale | null {
  const language = navigator.language.slice(0, 2) as Locale
  return SUPPORTED_LOCALES.includes(language) ? language : null
}

function detectLocale(): Locale {
  return readLocaleCookie() ?? readBrowserLocale() ?? appConfig.defaultLocale
}

function saveLocaleCookie(locale: Locale) {
  const oneYearInSeconds = 60 * 60 * 24 * 365
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${oneYearInSeconds}; samesite=lax`
}

interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState(detectLocale)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const setLocale = (nextLocale: Locale) => {
    saveLocaleCookie(nextLocale)
    startTransition(() => setLocaleState(nextLocale))
  }

  return <LocaleContext value={{ locale, setLocale }}>{children}</LocaleContext>
}

export function useLocale() {
  const context = use(LocaleContext)
  if (!context) throw new Error('useLocale must be used inside I18nProvider')
  return context
}

export function useT<Key extends string>(dictionary: Dictionary<Key>) {
  const { locale } = useLocale()

  return (key: Key, values: Record<string, string | number> = {}) => {
    let text = dictionary[locale][key]
    for (const [name, value] of Object.entries(values)) {
      text = text.replaceAll(`{${name}}`, String(value))
    }
    return text
  }
}
