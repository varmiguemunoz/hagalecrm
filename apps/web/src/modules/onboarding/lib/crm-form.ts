import { createCrmSchema } from '@hagalecrm/shared'

export const crmFormSchema = createCrmSchema.omit({ language: true })
