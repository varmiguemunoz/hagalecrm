import type { z } from 'zod'
import type { agreementFormSchema } from '@/modules/agency-crms/lib/agreement-form'
import type { newCrmSchema } from '@/modules/agency-crms/lib/new-crm-form'

export type AgreementFormInput = z.input<typeof agreementFormSchema>

export type AgreementFormValues = z.output<typeof agreementFormSchema>

export interface CrmListFilter {
  search: string
  page: number
  pageSize: number
}

export type NewCrmForm = z.infer<typeof newCrmSchema>
