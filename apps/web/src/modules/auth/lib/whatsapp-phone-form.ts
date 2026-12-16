import { phoneSchema } from '@hagalecrm/shared'
import { z } from 'zod'

const PHONE_SEPARATORS = /[\s().-]/g

export const whatsappPhoneFormSchema = z.object({
  phone: z
    .string()
    .transform((text) => text.replace(PHONE_SEPARATORS, ''))
    .pipe(phoneSchema),
})
