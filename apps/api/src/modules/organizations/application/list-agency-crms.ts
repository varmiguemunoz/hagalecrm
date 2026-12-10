import type { CrmAgreement } from '@/modules/organizations/domain/crm-agreement'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { CrmSearch, OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

export interface CrmWithAgreement {
  crm: Organization
  agreement: CrmAgreement | null
}

export class ListAgencyCrms {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly agreements: CrmAgreementRepository,
  ) {}

  async execute(agencyId: string, search: CrmSearch) {
    const { items, total } = await this.organizations.searchCrmsOfAgency(agencyId, search)
    const agreements = await this.agreements.findByCrms(items.map((crm) => crm.id))

    const withAgreements: CrmWithAgreement[] = items.map((crm) => ({
      crm,
      agreement: agreements.find((agreement) => agreement.crmId === crm.id) ?? null,
    }))

    return { items: withAgreements, total }
  }
}
