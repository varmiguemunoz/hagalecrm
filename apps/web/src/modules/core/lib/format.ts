import type { MoneyByCurrency } from '@hagalecrm/shared'
import type { Locale } from '@/modules/core/types/i18n.types'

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

export function formatMoneyList(amounts: MoneyByCurrency[], locale: Locale, empty: string) {
  if (amounts.length === 0) return empty
  return amounts.map(({ currency, amountCents }) => formatMoney(amountCents, currency, locale)).join(' · ')
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value)
}

export function formatDateTime(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function formatPercent(share: number, locale: Locale) {
  return new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'percent', maximumFractionDigits: 0 }).format(share)
}

export function formatShortDate(value: string, locale: Locale, timeZone: string) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { day: 'numeric', month: 'short', timeZone }).format(new Date(value))
}

export function formatMonth(value: string, locale: Locale, timeZone: string) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { month: 'short', year: 'numeric', timeZone }).format(new Date(value))
}

export function formatMediumDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'medium' }).format(new Date(value))
}

export function formatLongDate(value: string | Date, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long' }).format(new Date(value))
}

export function formatCalendarDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

const LOCAL_PHONE_DIGITS = 10

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < LOCAL_PHONE_DIGITS) return phone

  const local = digits.slice(-LOCAL_PHONE_DIGITS)
  const countryCode = digits.slice(0, -LOCAL_PHONE_DIGITS)
  const grouped = `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
  return countryCode ? `+${countryCode} ${grouped}` : grouped
}
