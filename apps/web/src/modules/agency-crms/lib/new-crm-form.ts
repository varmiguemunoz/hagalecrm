import { createCrmSchema } from '@hagalecrm/shared'

export const newCrmSchema = createCrmSchema.omit({ language: true })
