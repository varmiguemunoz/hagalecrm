import { z } from 'zod'

export const healthSchema = z.object({
  status: z.enum(['ok', 'down']),
  database: z.enum(['up', 'down']),
})

export type Health = z.infer<typeof healthSchema>
