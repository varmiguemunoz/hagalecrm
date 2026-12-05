import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { leadSchema } from './lead.contract.js'
import { objectIdSchema, pageQuerySchema, pageSchema } from './pagination.contract.js'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((text) => (text ? text : null))

export const companyFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  website: optionalText(200),
  phone: optionalText(40),
  city: optionalText(80),
  notes: optionalText(2000),
})

export const contactFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254).nullable(),
  phone: optionalText(40),
  jobTitle: optionalText(80),
  companyId: objectIdSchema.nullable(),
  notes: optionalText(2000),
})

export const updateCompanySchema = companyFieldsSchema.partial()
export const updateContactSchema = contactFieldsSchema.partial()

export const companySchema = companyFieldsSchema.extend({
  id: objectIdSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
})

export const contactSchema = contactFieldsSchema.extend({
  id: objectIdSchema,
  companyName: z.string().nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
})

export const directoryQuerySchema = pageQuerySchema.extend({ search: z.string().trim().max(120).optional() })

export const companyPageSchema = pageSchema(companySchema)
export const contactPageSchema = pageSchema(contactSchema)

export const contactDetailSchema = z.object({
  contact: contactSchema,
  company: companySchema.nullable(),
  leads: z.array(leadSchema),
})

export const companyDetailSchema = z.object({
  company: companySchema,
  contacts: z.array(contactSchema),
  leads: z.array(leadSchema),
})

export const leadContactLinkSchema = z.object({ lead: leadSchema, contact: contactSchema })

export type CompanyFields = z.infer<typeof companyFieldsSchema>
export type ContactFields = z.infer<typeof contactFieldsSchema>
export type UpdateCompany = z.infer<typeof updateCompanySchema>
export type UpdateContact = z.infer<typeof updateContactSchema>
export type Company = z.infer<typeof companySchema>
export type Contact = z.infer<typeof contactSchema>
export type DirectoryQuery = z.infer<typeof directoryQuerySchema>
export type CompanyPage = z.infer<typeof companyPageSchema>
export type ContactPage = z.infer<typeof contactPageSchema>
export type ContactDetail = z.infer<typeof contactDetailSchema>
export type CompanyDetail = z.infer<typeof companyDetailSchema>
export type LeadContactLink = z.infer<typeof leadContactLinkSchema>
