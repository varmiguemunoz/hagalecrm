import { z } from 'zod'

const dependencyStatusSchema = z.enum(['up', 'down'])

export const healthSchema = z.object({
  status: z.enum(['ok', 'down']),
  database: dependencyStatusSchema,
  cache: dependencyStatusSchema,
})

export type Health = z.infer<typeof healthSchema>
export type DependencyStatus = z.infer<typeof dependencyStatusSchema>
