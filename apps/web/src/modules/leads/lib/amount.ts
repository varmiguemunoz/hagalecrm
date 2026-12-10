const CENTS_PER_UNIT = 100
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

export function isAmountText(text: string) {
  return text === '' || AMOUNT_PATTERN.test(text)
}

export function amountTextToCents(text: string) {
  return text === '' ? null : Math.round(Number(text) * CENTS_PER_UNIT)
}

export function centsToText(cents: number | null) {
  return cents === null ? '' : String(cents / CENTS_PER_UNIT)
}

export function textToCents(text: string) {
  const clean = text.trim().replaceAll(',', '')
  return isAmountText(clean) ? amountTextToCents(clean) : undefined
}
