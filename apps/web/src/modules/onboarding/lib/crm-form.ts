import { createCrmSchema, crmTypeSchema, pipelineTemplateSchema } from '@hagalecrm/shared'

export const crmFormSchema = createCrmSchema
  .omit({ language: true })
  .extend({ crmType: crmTypeSchema, pipelineTemplate: pipelineTemplateSchema })
