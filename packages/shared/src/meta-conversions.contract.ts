import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'

export const metaPixelIdSchema = z.string().trim().regex(/^\d{10,20}$/)

export const saveMetaConversionsSchema = z.object({
  pixelId: metaPixelIdSchema,
  accessToken: z.string().trim().min(20).max(1000),
  testEventCode: z.string().trim().min(1).max(64).nullable(),
})

export const metaConversionsStatusSchema = z.object({
  isAvailable: z.boolean(),
  isConnected: z.boolean(),
  pixelId: z.string().nullable(),
  tokenHint: z.string().nullable(),
  testEventCode: z.string().nullable(),
  lastSentAt: isoDateSchema.nullable(),
  lastError: z.string().nullable(),
  lastErrorAt: isoDateSchema.nullable(),
})

export type SaveMetaConversions = z.infer<typeof saveMetaConversionsSchema>
export type SaveMetaConversionsInput = z.input<typeof saveMetaConversionsSchema>
export type MetaConversionsStatus = z.infer<typeof metaConversionsStatusSchema>
