import { z } from 'zod'

const schema = z.object({
  VITE_API_URL: z.url(),
  VITE_CLERK_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
})

export const env = schema.parse(import.meta.env)
