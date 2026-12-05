import { type CreateLead, currencySchema, type Lead } from '@hagalecrm/shared'
import { z } from 'zod'

const CENTS_PER_UNIT = 100

const optionalAmountText = z
  .string()
  .trim()
  .transform((text) => text.replaceAll(',', ''))
  .refine((text) => text === '' || /^\d+(\.\d{1,2})?$/.test(text), { params: { reason: 'amount' } })
  .transform((text) => (text === '' ? null : Math.round(Number(text) * CENTS_PER_UNIT)))

function isEmptyOrEmail(text: string) {
  return text === '' || z.email().safeParse(text).success
}

const attributeRowSchema = z.object({ key: z.string().trim().max(60), value: z.string().trim().max(500) })

export const leadFormSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    company: z.string().trim().max(120),
    phone: z.string().trim().max(40),
    email: z
      .string()
      .trim()
      .max(254)
      .refine(isEmptyOrEmail, { params: { reason: 'invalidEmail' } }),
    city: z.string().trim().max(80),
    source: z.string().trim().max(80),
    campaign: z.string().trim().max(120),
    value: optionalAmountText,
    currency: currencySchema,
    ownerId: z.string(),
    attributes: z.array(attributeRowSchema).max(50),
  })
  .refine(({ phone, email }) => Boolean(phone || email), { path: ['phone'], params: { reason: 'phoneOrEmail' } })

export type LeadFormInput = z.input<typeof leadFormSchema>
export type LeadFormValues = z.output<typeof leadFormSchema>

const textOrNull = (text: string) => text.trim() || null

function centsToText(cents: number | null) {
  return cents === null ? '' : String(cents / CENTS_PER_UNIT)
}

export function leadFormDefaults(lead: Lead | null): LeadFormInput {
  return {
    name: lead?.name ?? '',
    company: lead?.company ?? '',
    phone: lead?.phone ?? '',
    email: lead?.email ?? '',
    city: lead?.city ?? '',
    source: lead?.source ?? '',
    campaign: lead?.campaign ?? '',
    value: centsToText(lead?.valueCents ?? null),
    currency: lead?.currency ?? 'USD',
    ownerId: lead?.ownerId ?? '',
    attributes: Object.entries(lead?.attributes ?? {}).map(([key, value]) => ({ key, value })),
  }
}

function toAttributes(rows: LeadFormValues['attributes']) {
  const filled = rows.filter((row) => row.key !== '')
  return Object.fromEntries(filled.map((row) => [row.key, row.value]))
}

export function toLeadFields(values: LeadFormValues): CreateLead {
  return {
    name: values.name,
    company: textOrNull(values.company),
    phone: textOrNull(values.phone),
    email: textOrNull(values.email),
    city: textOrNull(values.city),
    source: textOrNull(values.source),
    campaign: textOrNull(values.campaign),
    valueCents: values.value,
    currency: values.currency,
    ownerId: values.ownerId || null,
    attributes: toAttributes(values.attributes),
  }
}
