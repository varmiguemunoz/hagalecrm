import { assertCrmOfAgency } from '@/modules/organizations/domain/agency-crm'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

export class FindAgencyCrm {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly agreements: CrmAgreementRepository,
  ) {}

  async execute(agencyId: string, crmId: string) {
    const crm = await this.organizations.findById(crmId)
    assertCrmOfAgency(crm, agencyId)

    return { crm, agreement: await this.agreements.findByCrm(crm.id) }
  }
}
