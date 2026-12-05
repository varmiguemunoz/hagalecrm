import type { CrmAgreement, CrmAgreementTerms } from './crm-agreement'

export const CRM_AGREEMENT_REPOSITORY = Symbol('CrmAgreementRepository')

export interface CrmAgreementRepository {
  findByCrm(crmId: string): Promise<CrmAgreement | null>
  findByCrms(crmIds: string[]): Promise<CrmAgreement[]>
  save(crmId: string, terms: CrmAgreementTerms): Promise<CrmAgreement>
}
