export const CRM_PEOPLE = Symbol('CrmPeople')

export interface CrmPerson {
  userId: string
  name: string | null
  email: string | null
}

export interface CrmPeople {
  list(crmId: string): Promise<CrmPerson[]>
}
