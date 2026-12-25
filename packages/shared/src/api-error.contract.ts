import { z } from 'zod'

export const apiErrorCodeSchema = z.enum(['NOT_FOUND', 'INVALID', 'CONFLICT', 'FORBIDDEN'])

export const apiErrorReasonSchema = z.enum([
  'already_member',
  'meta_not_available',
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
  'lead_not_discarded',
  'unknown_assignee',
  'not_agency_person',
  'not_author',
  'not_allowed',
  'invalid_payload',
  'agency_only',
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
