import { Inject, Injectable } from '@nestjs/common'
import type { CrmAgreement } from '@/modules/workspaces/domain/crm-agreement'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/workspaces/ports/crm-agreement.repository'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { type CrmSearch, ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'

export interface CrmWithAgreement {
  crm: Organization
  agreement: CrmAgreement | null
}

@Injectable()
export class ListAgencyCrms {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository,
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
