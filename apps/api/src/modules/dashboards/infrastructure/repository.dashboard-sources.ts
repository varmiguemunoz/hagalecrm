import type { CrmInfo, DashboardSources } from '@/modules/dashboards/domain/dashboard-sources'
import type { IntakeEventRepository } from '@/modules/intake/domain/intake-event'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

const PAGE_SIZE = 100

const toCrmInfo = ({ id, name, status }: Organization): CrmInfo => ({ id, name, status })

export interface DashboardRepositories {
  organizations: OrganizationRepository
  agreements: CrmAgreementRepository
  stages: PipelineStages
  intakeEvents: IntakeEventRepository
}

export class RepositoryDashboardSources implements DashboardSources {
  constructor(private readonly repositories: DashboardRepositories) {}

  async crm(crmId: string) {
    const organization = await this.repositories.organizations.findById(crmId)
    return organization?.type === 'crm' ? toCrmInfo(organization) : null
  }

  async agencyCrms(agencyId: string) {
    const crms: CrmInfo[] = []
    for (let page = 1; ; page++) {
      const { items, total } = await this.repositories.organizations.searchCrmsOfAgency(agencyId, { page, pageSize: PAGE_SIZE })
      crms.push(...items.map(toCrmInfo))
      if (crms.length >= total || items.length === 0) return crms
    }
  }

  async agreement(crmId: string) {
    const agreement = await this.repositories.agreements.findByCrm(crmId)
    if (!agreement) return null
    const { guaranteedLeadsPerMonth, adSpendCents, monthlyPriceCents, currency } = agreement
    return { guaranteedLeadsPerMonth, adSpendCents, monthlyPriceCents, currency }
  }

  async stages(crmId: string) {
    const stages = await this.repositories.stages.list(crmId)
    return [...stages].sort((first, second) => first.order - second.order).map(({ id, name }) => ({ id, name }))
  }

  intakeErrors(crmId: string, since: Date) {
    return this.repositories.intakeEvents.countErrors(crmId, since)
  }
}
