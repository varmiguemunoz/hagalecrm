import { z } from 'zod'
import { organizationNameSchema } from './organization.contract.js'
import { crmTypeSchema, DEFAULT_CRM_TYPE } from './crm-type.contract.js'
import { contentLanguageSchema, pipelineTemplateSchema } from './pipeline.contract.js'

export const createAgencySchema = z.object({
  name: organizationNameSchema,
})

export const createCrmSchema = z.object({
  name: organizationNameSchema,
  crmType: crmTypeSchema.default(DEFAULT_CRM_TYPE),
  pipelineTemplate: pipelineTemplateSchema.optional(),
  language: contentLanguageSchema,
})

export const convertToAgencySchema = createAgencySchema

export type ConvertToAgency = z.infer<typeof convertToAgencySchema>

export type CreateAgency = z.infer<typeof createAgencySchema>
export type CreateCrm = z.infer<typeof createCrmSchema>
