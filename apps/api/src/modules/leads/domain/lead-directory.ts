export const LEAD_DIRECTORY = Symbol('LeadDirectory')

export interface LeadDirectory {
  contactExists(crmId: string, contactId: string): Promise<boolean>
  companyExists(crmId: string, companyId: string): Promise<boolean>
}
