import type { CrmGuarantees } from '@/modules/notifications/domain/report-ports'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'

export class AgreementCrmGuarantees implements CrmGuarantees {
  constructor(private readonly agreements: CrmAgreementRepository) {}

  async guaranteedLeadsPerMonth(crmId: string) {
    return (await this.agreements.findByCrm(crmId))?.guaranteedLeadsPerMonth ?? null
  }
}
