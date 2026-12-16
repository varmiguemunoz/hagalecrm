import type { LeadFields } from '@/modules/leads'
import { dformsLeadPayload, isDformsSubmission } from '@/modules/intake/domain/dforms-submission'
import { parseAmountCents, readCurrency } from '@/modules/intake/domain/lead-amount'
import { isPlainObject } from '@/modules/intake/domain/plain-object'

type MappedField =
  | 'name'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'company'
  | 'city'
  | 'source'
  | 'campaign'
  | 'owner'
  | 'value'
  | 'currency'
  | 'note'
export type PayloadProblem = 'missing_contact' | 'invalid_email' | 'not_an_object'

const FIELD_ALIASES: Record<MappedField, string[]> = {
  name: ['name', 'nombre', 'full_name', 'fullname', 'nombre_completo', 'your_name'],
  firstName: ['first_name', 'firstname', 'nombres', 'primer_nombre'],
  lastName: ['last_name', 'lastname', 'apellido', 'apellidos'],
  email: ['email', 'correo', 'correo_electronico', 'e_mail', 'mail', 'email_address'],
  phone: ['phone', 'telefono', 'tel', 'celular', 'whatsapp', 'phone_number', 'mobile', 'movil', 'numero'],
  company: ['company', 'empresa', 'company_name', 'negocio'],
  city: ['city', 'ciudad'],
  source: ['source', 'fuente', 'utm_source', 'origen'],
  campaign: ['campaign', 'campana', 'utm_campaign', 'campaign_name'],
  owner: ['responsable', 'owner', 'owner_email', 'asignado_a', 'assigned_to', 'vendedor'],
  value: ['valor', 'value', 'valor_estimado', 'lead_value', 'monto'],
  currency: ['moneda', 'currency'],
  note: ['mensaje', 'message', 'comentario', 'comentarios', 'nota', 'notas', 'note', 'notes'],
}

const IGNORED_KEYS = new Set(['crmid', 'crm_id', 'organizationid', 'organization_id', 'key', 'api_key', 'apikey', 'token'])
const MAX_ATTRIBUTES = 50
const MAX_KEY_LENGTH = 60
const MAX_VALUE_LENGTH = 500
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeKey(key: string) {
  return key
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function textOf(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join(', ') || null
  if (isPlainObject(value)) return null
  const text = String(value).trim()
  return text ? text.slice(0, MAX_VALUE_LENGTH) : null
}

export function flattenPayload(payload: Record<string, unknown>): Map<string, string> {
  const flat = new Map<string, string>()

  const visit = (object: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(object)) {
      if (isPlainObject(value)) visit(value)
      const text = textOf(value)
      if (text && !flat.has(key.trim())) flat.set(key.trim(), text)
    }
  }

  visit(payload)
  return flat
}

function fieldOf(normalizedKey: string): MappedField | null {
  const entry = Object.entries(FIELD_ALIASES).find(([, aliases]) => aliases.includes(normalizedKey))
  return entry ? (entry[0] as MappedField) : null
}

function splitFields(flat: Map<string, string>) {
  const mapped: Partial<Record<MappedField, string>> = {}
  const attributes: Record<string, string> = {}

  for (const [key, value] of flat) {
    const normalized = normalizeKey(key)
    if (IGNORED_KEYS.has(normalized)) continue
    const field = fieldOf(normalized)
    if (field && !mapped[field]) mapped[field] = value
    else if (!field && Object.keys(attributes).length < MAX_ATTRIBUTES) attributes[key.slice(0, MAX_KEY_LENGTH)] = value
  }

  return { mapped, attributes }
}

export interface PayloadExtras {
  ownerEmail: string | null
  note: string | null
}

export type PayloadReading =
  { fields: LeadFields; extras: PayloadExtras; problem: null } | { fields: null; extras: null; problem: PayloadProblem }

export function readLeadPayload(payload: unknown): PayloadReading {
  if (!isPlainObject(payload)) return { fields: null, extras: null, problem: 'not_an_object' }

  const leadPayload = isDformsSubmission(payload) ? dformsLeadPayload(payload) : payload
  const { mapped, attributes } = splitFields(flattenPayload(leadPayload))
  const email = mapped.email?.toLowerCase() ?? null
  const phone = mapped.phone ?? null
  if (!email && !phone) return { fields: null, extras: null, problem: 'missing_contact' }
  if (email && !EMAIL_PATTERN.test(email)) return { fields: null, extras: null, problem: 'invalid_email' }

  const fullName = [mapped.firstName, mapped.lastName].filter(Boolean).join(' ')
  const name = fullName || mapped.name || email || phone || ''

  return {
    problem: null,
    extras: { ownerEmail: mapped.owner?.toLowerCase() ?? null, note: mapped.note ?? null },
    fields: {
      name: name.slice(0, 120),
      company: mapped.company ?? null,
      phone,
      email,
      city: mapped.city ?? null,
      source: mapped.source ?? null,
      campaign: mapped.campaign ?? null,
      valueCents: mapped.value ? parseAmountCents(mapped.value) : null,
      currency: readCurrency(mapped.currency),
      ownerId: null,
      attributes,
    },
  }
}
