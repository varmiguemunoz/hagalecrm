import { z } from 'zod'
import { agreementSummarySchema, crmAgreementSchema, savedCrmAgreementSchema } from './agreement.contract.js'
import { isoDateSchema } from './date.contract.js'
import { crmTypeSchema } from './crm-type.contract.js'
import { agencyRoleSchema, crmRoleSchema } from './membership.contract.js'
import { createCrmSchema } from './onboarding.contract.js'
import { organizationNameSchema, organizationStatusSchema } from './organization.contract.js'
import { objectIdSchema, pageQuerySchema, pageSchema } from './pagination.contract.js'

export const workspaceRefSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('agency'), id: objectIdSchema }),
  z.object({ kind: z.literal('crm'), id: objectIdSchema }),
])

export const agencyWorkspaceSchema = z.object({
  id: objectIdSchema,
  name: organizationNameSchema,
  status: organizationStatusSchema,
  myRole: agencyRoleSchema,
})

export const crmWorkspaceSchema = z.object({
  id: objectIdSchema,
  name: organizationNameSchema,
  status: organizationStatusSchema,
  parentAgencyId: objectIdSchema.nullable(),
  crmType: crmTypeSchema,
  myRole: crmRoleSchema,
})

export const agencyCrmSummarySchema = z.object({
  id: objectIdSchema,
  name: organizationNameSchema,
  status: organizationStatusSchema,
  crmType: crmTypeSchema,
  agreement: agreementSummarySchema.nullable(),
  createdAt: isoDateSchema,
})

export const agencyCrmDetailSchema = z.object({
  id: objectIdSchema,
  name: organizationNameSchema,
  status: organizationStatusSchema,
  crmType: crmTypeSchema,
  agreement: savedCrmAgreementSchema.nullable(),
  createdAt: isoDateSchema,
})

export const createAgencyCrmSchema = createCrmSchema.extend({
  agreement: crmAgreementSchema.nullable(),
})

export const updateAgencyCrmSchema = z
  .object({
    name: organizationNameSchema.optional(),
    status: organizationStatusSchema.optional(),
  })
  .refine((changes) => changes.name !== undefined || changes.status !== undefined, { message: 'Send a name or a status' })

export const agencyCrmsQuerySchema = pageQuerySchema.extend({
  search: z.string().trim().max(80).optional(),
})

export const agencyCrmPageSchema = pageSchema(agencyCrmSummarySchema)

export type WorkspaceRef = z.infer<typeof workspaceRefSchema>
export type AgencyWorkspace = z.infer<typeof agencyWorkspaceSchema>
export type CrmWorkspace = z.infer<typeof crmWorkspaceSchema>
export type AgencyCrmSummary = z.infer<typeof agencyCrmSummarySchema>
export type AgencyCrmsQuery = z.infer<typeof agencyCrmsQuerySchema>
export type AgencyCrmPage = z.infer<typeof agencyCrmPageSchema>
export type AgencyCrmDetail = z.infer<typeof agencyCrmDetailSchema>
export type CreateAgencyCrm = z.infer<typeof createAgencyCrmSchema>
export type UpdateAgencyCrm = z.infer<typeof updateAgencyCrmSchema>
