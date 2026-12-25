import { saveMetaConversionsSchema } from '@hagalecrm/shared'
import { z } from 'zod'

const optionalTestEventCode = z
  .string()
  .trim()
  .max(64)
  .transform((code) => code || null)

export const metaConversionsFormSchema = saveMetaConversionsSchema.extend({ testEventCode: optionalTestEventCode })
