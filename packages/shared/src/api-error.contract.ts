import { z } from 'zod'

export const apiErrorCodeSchema = z.enum(['NOT_FOUND', 'INVALID', 'CONFLICT'])

export const apiErrorSchema = z.object({
  statusCode: z.number(),
  code: apiErrorCodeSchema,
  message: z.string(),
})

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>
export type ApiError = z.infer<typeof apiErrorSchema>
