import { createHash } from 'node:crypto'
import type { MetaPayload, MetaUserData } from '@/modules/conversions/types/meta-conversions.types'
import type { Lead } from '@/modules/leads'

const DEFAULT_COUNTRY_CODE = '57'
const LOCAL_PHONE_DIGITS = 10
const DEFAULT_CURRENCY = 'COP'
const LEAD_EVENT_SOURCE = 'HágaleCRM'
const MAX_EVENT_AGE_MS = 7 * 24 * 60 * 60 * 1000

function hashed(value: string | null | undefined) {
  const normalized = value?.trim().toLowerCase()
  if (!normalized) return undefined
  return [createHash('sha256').update(normalized).digest('hex')]
}

function phoneWithCountry(phone: string | null) {
  const digits = phone?.replace(/\D/g, '') ?? ''
  return digits.length === LOCAL_PHONE_DIGITS ? DEFAULT_COUNTRY_CODE + digits : digits
}

function cityKey(city: string | null) {
  return city?.replace(/[^\p{L}\p{N}]/gu, '') ?? null
}

function nameParts(name: string) {
  const isContactData = name.includes('@') || !/\p{L}/u.test(name)
  if (isContactData) return { firstName: null, lastName: null }

  const [firstName = null, ...rest] = name.trim().split(/\s+/)
  return { firstName, lastName: rest.join(' ') }
}

function userDataOf(lead: Lead): MetaUserData {
  const { firstName, lastName } = nameParts(lead.name)
  const userData = {
    em: hashed(lead.email),
    ph: hashed(phoneWithCountry(lead.phone)),
    fn: hashed(firstName),
    ln: hashed(lastName),
    ct: hashed(cityKey(lead.city)),
    external_id: hashed(lead.id),
    fbc: lead.adClick?.fbc ?? undefined,
    fbp: lead.adClick?.fbp ?? undefined,
  }
  return Object.fromEntries(Object.entries(userData).filter(([, value]) => value !== undefined)) as unknown as MetaUserData
}

function customDataOf({ valueCents, currency }: Lead) {
  return { value: (valueCents ?? 0) / 100, currency: currency || DEFAULT_CURRENCY, lead_event_source: LEAD_EVENT_SOURCE }
}

function buildMetaPayload(lead: Lead, wonAt: Date, testEventCode: string | null): MetaPayload {
  const event = {
    event_name: 'Purchase' as const,
    event_time: Math.floor(wonAt.getTime() / 1000),
    event_id: `won-${lead.id}`,
    action_source: 'system_generated' as const,
    user_data: userDataOf(lead),
    custom_data: customDataOf(lead),
  }
  return testEventCode ? { data: [event], test_event_code: testEventCode } : { data: [event] }
}

function hasMetaIdentifier({ email, phone, adClick }: Pick<Lead, 'email' | 'phone' | 'adClick'>) {
  return Boolean(email || phone || adClick?.fbc || adClick?.fbp)
}

function isTooOldForMeta(wonAt: Date, now: Date) {
  return now.getTime() - wonAt.getTime() > MAX_EVENT_AGE_MS
}

export { buildMetaPayload, hasMetaIdentifier, isTooOldForMeta }
