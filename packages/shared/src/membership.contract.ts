import { z } from 'zod'
import { organizationNameSchema } from './organization.contract.js'
import { objectIdSchema } from './pagination.contract.js'

export const agencyRoleSchema = z.enum(['owner', 'agency_admin'])

export const crmRoleSchema = z.enum(['admin', 'seller'])

export const roleSchema = z.enum([...agencyRoleSchema.options, ...crmRoleSchema.options])

export const agencyMembershipSchema = z.object({
  organizationType: z.literal('agency'),
  organizationId: objectIdSchema,
  organizationName: organizationNameSchema,
  role: agencyRoleSchema,
})

export const crmMembershipSchema = z.object({
  organizationType: z.literal('crm'),
  organizationId: objectIdSchema,
  organizationName: organizationNameSchema,
  parentAgencyId: objectIdSchema.nullable(),
  role: crmRoleSchema,
})

export const membershipSchema = z.discriminatedUnion('organizationType', [agencyMembershipSchema, crmMembershipSchema])

export type AgencyRole = z.infer<typeof agencyRoleSchema>
export type CrmRole = z.infer<typeof crmRoleSchema>
export type Role = AgencyRole | CrmRole
export type AgencyMembership = z.infer<typeof agencyMembershipSchema>
export type CrmMembership = z.infer<typeof crmMembershipSchema>
export type Membership = z.infer<typeof membershipSchema>
