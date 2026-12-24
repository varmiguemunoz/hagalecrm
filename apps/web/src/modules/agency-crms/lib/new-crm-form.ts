import { createCrmSchema, crmTypeSchema, pipelineTemplateSchema } from '@hagalecrm/shared'

export const newCrmSchema = createCrmSchema
  .omit({ language: true })
  .extend({ crmType: crmTypeSchema, pipelineTemplate: pipelineTemplateSchema })
