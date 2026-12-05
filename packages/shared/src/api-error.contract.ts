import { z } from 'zod'

export const apiErrorCodeSchema = z.enum(['NOT_FOUND', 'INVALID', 'CONFLICT', 'FORBIDDEN'])

export const apiErrorReasonSchema = z.enum([
  'already_member',
  'last_owner',
  'role_mismatch',
  'invitation_expired',
  'invitation_revoked',
  'invitation_used',
  'email_mismatch',
  'crm_has_agency',
  'duplicate_lead',
  'unknown_owner',
  'unknown_stage',
  'lead_discarded',
  'unknown_assignee',
  'not_author',
  'invalid_payload',
  'unknown_contact',
  'unknown_company',
])

export const apiErrorSchema = z.object({
  statusCode: z.number(),
  code: apiErrorCodeSchema,
  message: z.string(),
  reason: apiErrorReasonSchema.optional(),
  existingLeadId: z.string().optional(),
})

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>
export type ApiErrorReason = z.infer<typeof apiErrorReasonSchema>
export type ApiError = z.infer<typeof apiErrorSchema>
