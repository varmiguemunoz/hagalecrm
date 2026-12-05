import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'

export class GetCrmAgreement {
  constructor(private readonly agreements: CrmAgreementRepository) {}

  execute(crmId: string) {
    return this.agreements.findByCrm(crmId)
  }
}
