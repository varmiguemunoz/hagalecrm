import type { Locale } from '@/modules/core/lib/i18n'

const INTL_LOCALE: Record<Locale, string> = { es: 'es', en: 'en-US' }

function currencyDecimals(currency: string) {
  const formatter = new Intl.NumberFormat('en', { style: 'currency', currency })
  return formatter.resolvedOptions().maximumFractionDigits ?? 2
}

export function formatMoney(amountInCents: number, currency: string, locale: Locale) {
  const code = currency.toUpperCase()
  const amount = amountInCents / 10 ** currencyDecimals(code)
  return new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'currency', currency: code }).format(amount)
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value)
}

export function formatDateTime(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function formatLongDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long' }).format(new Date(value))
}
