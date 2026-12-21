import { Injectable } from '@nestjs/common'
import { CrmAgreementRepository } from '@/modules/workspaces'

@Injectable()
class CrmGuaranteesService {
  constructor(private readonly agreements: CrmAgreementRepository) {}

  async guaranteedLeadsPerMonth(crmId: string) {
    return (await this.agreements.findByCrm(crmId))?.guaranteedLeadsPerMonth ?? null
  }
}

export { CrmGuaranteesService }
