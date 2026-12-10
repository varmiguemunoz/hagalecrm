import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { optionalText } from './lead.contract.js'
import { objectIdSchema, pageQuerySchema, pageSchema } from './pagination.contract.js'

export const intakeStatusSchema = z.enum(['created', 'duplicate', 'error'])

export const intakeResultSchema = z.object({
  status: intakeStatusSchema,
  leadId: objectIdSchema.nullable(),
})

export const webhookSettingsSchema = z.object({
  defaultOwnerId: z.string().min(1).max(64).nullable(),
  defaultSource: optionalText(80),
  defaultCampaign: optionalText(120),
})

export const webhookIntegrationSchema = z.object({
  isConfigured: z.boolean(),
  settings: webhookSettingsSchema,
  keyPrefix: z.string().nullable(),
  rotatedAt: isoDateSchema.nullable(),
  lastReceivedAt: isoDateSchema.nullable(),
})

export const webhookKeySchema = z.object({ key: z.string(), keyPrefix: z.string() })

export const intakeEventSchema = z.object({
  id: objectIdSchema,
  status: intakeStatusSchema,
  leadId: objectIdSchema.nullable(),
  error: z.string().nullable(),
  payload: z.string(),
  receivedAt: isoDateSchema,
})

export const intakeEventQuerySchema = pageQuerySchema.extend({ status: intakeStatusSchema.optional() })

export const intakeEventPageSchema = pageSchema(intakeEventSchema)

export const IMPORT_BATCH_SIZE = 500

export const importRowSchema = z.record(z.string().max(60), z.string().max(1000))

export const importLeadsSchema = z.object({
  firstRowNumber: z.number().int().min(1),
  rows: z.array(importRowSchema).min(1).max(IMPORT_BATCH_SIZE),
})

export const importRowResultSchema = z.object({
  rowNumber: z.number().int().min(1),
  status: intakeStatusSchema,
  leadId: objectIdSchema.nullable(),
  error: z.string().nullable(),
})

export const importReportSchema = z.object({ results: z.array(importRowResultSchema) })

export type IntakeStatus = z.infer<typeof intakeStatusSchema>
export type IntakeResult = z.infer<typeof intakeResultSchema>
export type WebhookSettings = z.infer<typeof webhookSettingsSchema>
export type WebhookSettingsInput = z.input<typeof webhookSettingsSchema>
export type WebhookIntegration = z.infer<typeof webhookIntegrationSchema>
export type WebhookKey = z.infer<typeof webhookKeySchema>
export type IntakeEvent = z.infer<typeof intakeEventSchema>
export type IntakeEventQuery = z.infer<typeof intakeEventQuerySchema>
export type IntakeEventPage = z.infer<typeof intakeEventPageSchema>
export type ImportRow = z.infer<typeof importRowSchema>
export type ImportLeads = z.infer<typeof importLeadsSchema>
export type ImportRowResult = z.infer<typeof importRowResultSchema>
export type ImportReport = z.infer<typeof importReportSchema>
