import type { AdClick, LeadFields } from '@/modules/leads'
import { parseAmountCents, readCurrency } from '@/modules/intake/helpers/lead-amount.helper'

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
  | 'fbclid'
  | 'fbc'
  | 'fbp'
type PayloadProblem = 'missing_contact' | 'invalid_email' | 'not_an_object'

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
  fbclid: ['fbclid'],
  fbc: ['fbc', '_fbc'],
  fbp: ['fbp', '_fbp'],
}

const IGNORED_KEYS = new Set(['crmid', 'crm_id', 'organizationid', 'organization_id', 'key', 'api_key', 'apikey', 'token'])
const NAME_FIELDS = new Set<MappedField | null>(['name', 'firstName', 'lastName'])
const CONTACT_FIELDS = new Set<MappedField | null>(['email', 'phone'])
const MAX_ATTRIBUTES = 50
const MAX_KEY_LENGTH = 60
const MAX_VALUE_LENGTH = 500
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface PayloadObject {
  path: string[]
  values: Record<string, unknown>
}

type MappedFields = Partial<Record<MappedField, string>>
type Attributes = Record<string, string>

function normalizeKey(key: string) {
  return key
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function textOf(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join(', ') || null
  if (isPlainObject(value)) return null
  const text = String(value).trim()
  return text ? text.slice(0, MAX_VALUE_LENGTH) : null
}

function fieldOf(key: string): MappedField | null {
  const normalizedKey = normalizeKey(key)
  const entry = Object.entries(FIELD_ALIASES).find(([, aliases]) => aliases.includes(normalizedKey))
  return entry ? (entry[0] as MappedField) : null
}

function objectsOf(payload: Record<string, unknown>) {
  const objects: PayloadObject[] = [{ path: [], values: payload }]
  for (const { path, values } of objects) {
    for (const [key, value] of Object.entries(values)) {
      if (isPlainObject(value)) objects.push({ path: [...path, key], values: value })
    }
  }
  return objects
}

function holdsContact({ values }: PayloadObject) {
  return Object.entries(values).some(([key, value]) => CONTACT_FIELDS.has(fieldOf(key)) && textOf(value) !== null)
}

function contactFirst(objects: PayloadObject[]) {
  const contact = objects.find(holdsContact)
  if (!contact) return { contact: null, ordered: objects }
  return { contact, ordered: [contact, ...objects.filter((object) => object !== contact)] }
}

function storableKey(key: string) {
  return key.replaceAll('.', '_').replace(/^\$+/, '').slice(0, MAX_KEY_LENGTH)
}

function addAttribute(attributes: Attributes, key: string, value: string) {
  const attributeKey = storableKey(key)
  if (!attributeKey || attributeKey in attributes || Object.keys(attributes).length >= MAX_ATTRIBUTES) return
  attributes[attributeKey] = value
}

function readObject(object: PayloadObject, isContact: boolean, mapped: MappedFields, attributes: Attributes) {
  for (const [key, value] of Object.entries(object.values)) {
    const text = textOf(value)
    if (!text || IGNORED_KEYS.has(normalizeKey(key))) continue

    const field = fieldOf(key)
    const isNameOutsideContact = NAME_FIELDS.has(field) && !isContact
    if (field && !isNameOutsideContact) mapped[field] ??= text
    else addAttribute(attributes, isNameOutsideContact ? [...object.path, key].join('_') : key, text)
  }
}

function splitFields(payload: Record<string, unknown>) {
  const mapped: MappedFields = {}
  const attributes: Attributes = {}
  const { contact, ordered } = contactFirst(objectsOf(payload))

  for (const object of ordered) readObject(object, object === contact, mapped, attributes)
  return { mapped, attributes }
}

interface PayloadExtras {
  ownerEmail: string | null
  note: string | null
}

type PayloadReading = { fields: LeadFields; extras: PayloadExtras; problem: null } | { fields: null; extras: null; problem: PayloadProblem }

function adClickOf({ fbclid, fbc, fbp }: MappedFields, receivedAt: Date): AdClick | null {
  const click = fbc ?? (fbclid ? `fb.1.${receivedAt.getTime()}.${fbclid}` : null)
  if (!click && !fbp) return null
  return { fbc: click, fbp: fbp ?? null }
}

function readLeadPayload(payload: unknown, receivedAt = new Date()): PayloadReading {
  if (!isPlainObject(payload)) return { fields: null, extras: null, problem: 'not_an_object' }

  const { mapped, attributes } = splitFields(payload)
  const email = mapped.email?.toLowerCase() ?? null
  const phone = mapped.phone ?? null
  if (!email && !phone) return { fields: null, extras: null, problem: 'missing_contact' }
  if (email && !EMAIL_PATTERN.test(email)) return { fields: null, extras: null, problem: 'invalid_email' }

  const fullName = [mapped.firstName, mapped.lastName].filter(Boolean).join(' ')
  const name = (mapped.name ?? fullName) || email || phone || ''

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
      adClick: adClickOf(mapped, receivedAt),
    },
  }
}

export { readLeadPayload, type PayloadExtras, type PayloadProblem, type PayloadReading }
