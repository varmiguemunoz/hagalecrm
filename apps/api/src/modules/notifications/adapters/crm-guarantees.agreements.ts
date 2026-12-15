import { Inject, Injectable } from '@nestjs/common'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/workspaces'
import type { CrmGuarantees } from '@/modules/notifications/ports/crm-guarantees'

@Injectable()
export class AgreementCrmGuarantees implements CrmGuarantees {
  constructor(@Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository) {}

  async guaranteedLeadsPerMonth(crmId: string) {
    return (await this.agreements.findByCrm(crmId))?.guaranteedLeadsPerMonth ?? null
  }
}
