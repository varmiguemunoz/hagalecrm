export const CRM_GUARANTEES = Symbol('CrmGuarantees')

export interface CrmGuarantees {
  guaranteedLeadsPerMonth(crmId: string): Promise<number | null>
}
