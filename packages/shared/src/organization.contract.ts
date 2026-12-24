import { z } from 'zod'
import { crmTypeSchema } from './crm-type.contract.js'
import { isoDateSchema } from './date.contract.js'
import { objectIdSchema } from './pagination.contract.js'

export const organizationTypeSchema = z.enum(['agency', 'crm'])

export const organizationStatusSchema = z.enum(['active', 'inactive'])

export const organizationNameSchema = z.string().trim().min(2).max(120)

export const organizationSchema = z.object({
  id: objectIdSchema,
  type: organizationTypeSchema,
  name: organizationNameSchema,
  status: organizationStatusSchema,
  parentAgencyId: objectIdSchema.nullable(),
  crmType: crmTypeSchema.nullable(),
  createdAt: isoDateSchema,
})

export type OrganizationType = z.infer<typeof organizationTypeSchema>
export type OrganizationStatus = z.infer<typeof organizationStatusSchema>
export type Organization = z.infer<typeof organizationSchema>
