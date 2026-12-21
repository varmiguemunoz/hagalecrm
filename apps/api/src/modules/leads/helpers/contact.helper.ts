import type { LeadFields } from '@/modules/leads/types/lead.types'

const PHONE_KEY_LENGTH = 10
const MIN_PHONE_DIGITS = 7

function digitsOf(phone: string | null) {
  return phone?.replace(/\D/g, '') ?? ''
}

function normalizePhone(phone: string | null) {
  const digits = digitsOf(phone)
  if (!phone || digits.length === 0) return null
  return phone.trim().startsWith('+') ? `+${digits}` : digits
}

function phoneKeyOf(phone: string | null) {
  const digits = digitsOf(phone)
  if (digits.length < MIN_PHONE_DIGITS) return null
  return digits.slice(-PHONE_KEY_LENGTH)
}

function normalizeEmail(email: string | null) {
  return email?.trim().toLowerCase() || null
}

function normalizeContact<Fields extends Partial<LeadFields>>(fields: Fields): Fields {
  const normalized = { ...fields }
  if ('phone' in fields) normalized.phone = normalizePhone(fields.phone ?? null)
  if ('email' in fields) normalized.email = normalizeEmail(fields.email ?? null)
  return normalized
}

export { digitsOf, normalizeContact, normalizePhone, phoneKeyOf }
