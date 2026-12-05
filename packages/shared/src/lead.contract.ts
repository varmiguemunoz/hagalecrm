import { z } from 'zod'
import { currencySchema } from './agreement.contract.js'
import { isoDateSchema } from './date.contract.js'
import { objectIdSchema, pageQuerySchema, pageSchema } from './pagination.contract.js'

export const leadOriginSchema = z.enum(['manual', 'webhook', 'api', 'csv'])
export const leadStatusSchema = z.enum(['open', 'won', 'lost', 'discarded'])
export const discardCategorySchema = z.enum(['invalid', 'duplicate', 'spam', 'not_interested', 'unreachable', 'other'])

const MAX_ATTRIBUTES = 50

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((text) => (text ? text : null))

export const leadAttributesSchema = z
  .record(z.string().trim().min(1).max(60), z.string().trim().max(500))
  .refine((attributes) => Object.keys(attributes).length <= MAX_ATTRIBUTES)

const leadFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  company: optionalText(120),
  phone: optionalText(40),
  email: z.email().max(254).nullable(),
  city: optionalText(80),
  source: optionalText(80),
  campaign: optionalText(120),
  valueCents: z.number().int().min(0).max(1_000_000_000_000).nullable(),
  currency: currencySchema,
  ownerId: z.string().min(1).nullable(),
  contactId: objectIdSchema.nullable().optional(),
  companyId: objectIdSchema.nullable().optional(),
  attributes: leadAttributesSchema,
})

const hasContactChannel = ({ phone, email }: { phone?: string | null; email?: string | null }) => Boolean(phone || email)

export const createLeadSchema = leadFieldsSchema.refine(hasContactChannel, {
  path: ['phone'],
  params: { reason: 'phoneOrEmail' },
  message: 'Add a phone or an email',
})

export const updateLeadSchema = leadFieldsSchema.partial()

export const discardLeadSchema = z.object({
  category: discardCategorySchema,
  reason: optionalText(300),
})

export const leadDiscardSchema = z.object({
  category: discardCategorySchema,
  reason: z.string().nullable(),
  discardedAt: isoDateSchema,
})

export const leadMilestonesSchema = z.object({
  firstContactedAt: isoDateSchema.nullable(),
  qualifiedAt: isoDateSchema.nullable(),
  wonAt: isoDateSchema.nullable(),
  lostAt: isoDateSchema.nullable(),
})

export const leadSchema = z.object({
  id: objectIdSchema,
  crmId: objectIdSchema,
  name: z.string(),
  company: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  city: z.string().nullable(),
  source: z.string().nullable(),
  campaign: z.string().nullable(),
  origin: leadOriginSchema,
  valueCents: z.number().nullable(),
  currency: currencySchema,
  ownerId: z.string().nullable(),
  contactId: objectIdSchema.nullable(),
  companyId: objectIdSchema.nullable(),
  stageId: objectIdSchema.nullable(),
  status: leadStatusSchema,
  attributes: z.record(z.string(), z.string()),
  milestones: leadMilestonesSchema,
  discard: leadDiscardSchema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
})

export const leadListQuerySchema = pageQuerySchema.extend({
  search: z.string().trim().max(120).optional(),
  stageId: objectIdSchema.optional(),
  ownerId: z.string().min(1).optional(),
  status: leadStatusSchema.optional(),
  source: z.string().trim().max(80).optional(),
  campaign: z.string().trim().max(120).optional(),
})

export const leadPageSchema = pageSchema(leadSchema)

export const moveLeadSchema = z.object({
  stageId: objectIdSchema,
  valueCents: z.number().int().min(0).max(1_000_000_000_000).nullable().optional(),
})

export const boardQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  ownerId: z.string().min(1).optional(),
})

export const boardColumnSchema = z.object({
  stageId: objectIdSchema,
  total: z.number().int().min(0),
  leads: z.array(leadSchema),
})

export const boardSchema = z.object({ columns: z.array(boardColumnSchema) })

export const UNASSIGNED_OWNER = 'unassigned'

export const crmPersonSchema = z.object({
  userId: z.string(),
  name: z.string().nullable(),
  email: z.string().nullable(),
})

export const crmPeopleSchema = z.object({ people: z.array(crmPersonSchema) })

export type LeadOrigin = z.infer<typeof leadOriginSchema>
export type LeadStatus = z.infer<typeof leadStatusSchema>
export type DiscardCategory = z.infer<typeof discardCategorySchema>
export type CreateLead = z.infer<typeof createLeadSchema>
export type CreateLeadInput = z.input<typeof createLeadSchema>
export type UpdateLead = z.infer<typeof updateLeadSchema>
export type DiscardLead = z.infer<typeof discardLeadSchema>
export type Lead = z.infer<typeof leadSchema>
export type LeadListQuery = z.infer<typeof leadListQuerySchema>
export type LeadPage = z.infer<typeof leadPageSchema>
export type MoveLead = z.infer<typeof moveLeadSchema>
export type BoardQuery = z.infer<typeof boardQuerySchema>
export type BoardColumn = z.infer<typeof boardColumnSchema>
export type Board = z.infer<typeof boardSchema>
export type CrmPerson = z.infer<typeof crmPersonSchema>
export type CrmPeople = z.infer<typeof crmPeopleSchema>
