import { z } from 'zod'
import appConfigFile from '@/app.config.json'

const appConfigSchema = z.object({
  name: z.string().min(1),
  theme: z.string().min(1),
  defaultLocale: z.enum(['es', 'en']),
})

export const appConfig = appConfigSchema.parse(appConfigFile)

export type Locale = z.infer<typeof appConfigSchema>['defaultLocale']
