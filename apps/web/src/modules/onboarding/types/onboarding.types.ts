import type { z } from 'zod'
import type { crmFormSchema } from '@/modules/onboarding/lib/crm-form'

export type CrmForm = z.infer<typeof crmFormSchema>

export type OnboardingKind = 'crm' | 'agency'
