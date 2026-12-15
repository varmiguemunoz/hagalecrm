import { Inject, Injectable } from '@nestjs/common'
import { assertCrmOfAgency } from '@/modules/workspaces/domain/agency-crm'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/workspaces/ports/crm-agreement.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'

@Injectable()
export class FindAgencyCrm {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository,
  ) {}

  async execute(agencyId: string, crmId: string) {
    const crm = await this.organizations.findById(crmId)
    assertCrmOfAgency(crm, agencyId)

    return { crm, agreement: await this.agreements.findByCrm(crm.id) }
  }
}
