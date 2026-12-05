import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { roleSchema } from './membership.contract.js'
import { organizationNameSchema, organizationTypeSchema } from './organization.contract.js'
import { objectIdSchema } from './pagination.contract.js'
import { contentLanguageSchema } from './pipeline.contract.js'

export const inviteMemberSchema = z.object({
  email: z.email().max(254),
  role: roleSchema,
  language: contentLanguageSchema,
})

export const changeMemberRoleSchema = z.object({
  role: roleSchema,
})

export const teamMemberSchema = z.object({
  userId: z.string(),
  name: z.string().nullable(),
  email: z.string().nullable(),
  imageUrl: z.string().nullable(),
  role: roleSchema,
  joinedAt: isoDateSchema,
})

export const pendingInvitationSchema = z.object({
  id: objectIdSchema,
  email: z.string(),
  role: roleSchema,
  isExpired: z.boolean(),
  expiresAt: isoDateSchema,
  createdAt: isoDateSchema,
})

export const teamSchema = z.object({
  members: z.array(teamMemberSchema),
  invitations: z.array(pendingInvitationSchema),
})

export const invitationStatusSchema = z.enum(['pending', 'expired', 'accepted', 'revoked'])

export const invitationPreviewSchema = z.object({
  organizationName: organizationNameSchema,
  organizationType: organizationTypeSchema,
  role: roleSchema,
  email: z.string(),
  inviterName: z.string().nullable(),
  status: invitationStatusSchema,
})

export type InviteMember = z.infer<typeof inviteMemberSchema>
export type ChangeMemberRole = z.infer<typeof changeMemberRoleSchema>
export type TeamMember = z.infer<typeof teamMemberSchema>
export type PendingInvitation = z.infer<typeof pendingInvitationSchema>
export type Team = z.infer<typeof teamSchema>
export type InvitationStatus = z.infer<typeof invitationStatusSchema>
export type InvitationPreview = z.infer<typeof invitationPreviewSchema>
