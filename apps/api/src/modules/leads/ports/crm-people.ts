import type { CrmPerson } from '@/modules/leads/domain/crm-person'

export const CRM_PEOPLE = Symbol('CrmPeople')

export interface CrmPeople {
  list(crmId: string): Promise<CrmPerson[]>
}
