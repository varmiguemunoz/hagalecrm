import { z } from 'zod'
import appConfigFile from '@/app.config.json'

export const appConfigSchema = z.object({
  name: z.string().min(1),
  theme: z.string().min(1),
  defaultLocale: z.enum(['es', 'en']),
})

export const appConfig = appConfigSchema.parse(appConfigFile)
