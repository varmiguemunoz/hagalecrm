import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'

export const currentUserSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  name: z.string().nullable(),
  imageUrl: z.string().nullable(),
  createdAt: isoDateSchema,
})

export type CurrentUser = z.infer<typeof currentUserSchema>
