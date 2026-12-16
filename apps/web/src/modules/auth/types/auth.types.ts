import type { z } from 'zod'
import type { whatsappPhoneFormSchema } from '@/modules/auth/lib/whatsapp-phone-form'

export type WhatsappPhoneFormInput = z.input<typeof whatsappPhoneFormSchema>
export type WhatsappPhoneFormValues = z.output<typeof whatsappPhoneFormSchema>
