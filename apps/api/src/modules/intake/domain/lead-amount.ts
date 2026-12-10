import type { LeadCurrency } from '@/modules/leads/domain/lead'

const CURRENCIES: LeadCurrency[] = ['USD', 'COP', 'MXN']
const GROUPED_THOUSANDS = /^\d{1,3}([.,]\d{3})+$/
const PLAIN_AMOUNT = /^\d+([.,]\d{1,2})?$/
const MAX_CENTS = 1_000_000_000_000

export function parseAmountCents(text: string) {
  const digits = text.replace(/[^\d.,]/g, '')
  const amount = GROUPED_THOUSANDS.test(digits)
    ? Number(digits.replace(/[.,]/g, ''))
    : PLAIN_AMOUNT.test(digits)
      ? Number(digits.replace(',', '.'))
      : Number.NaN
  const cents = Math.round(amount * 100)
  return Number.isFinite(cents) && cents <= MAX_CENTS ? cents : null
}

export function readCurrency(text: string | undefined): LeadCurrency {
  const code = text?.trim().toUpperCase()
  return CURRENCIES.find((currency) => currency === code) ?? 'USD'
}
