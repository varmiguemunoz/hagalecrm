import { Inject, Injectable } from '@nestjs/common'
import type { CrmInfo, DashboardSources } from '@/modules/dashboards/ports/dashboard-sources'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads'
import {
  CRM_AGREEMENT_REPOSITORY,
  type CrmAgreementRepository,
  type Organization,
  ORGANIZATION_REPOSITORY,
  type OrganizationRepository,
} from '@/modules/workspaces'
import { INTAKE_EVENT_REPOSITORY, type IntakeEventRepository } from '@/modules/intake'

const PAGE_SIZE = 100

const toCrmInfo = ({ id, name, status }: Organization): CrmInfo => ({ id, name, status })

@Injectable()
export class RepositoryDashboardSources implements DashboardSources {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository,
    @Inject(PIPELINE_STAGES) private readonly pipelineStages: PipelineStages,
    @Inject(INTAKE_EVENT_REPOSITORY) private readonly intakeEvents: IntakeEventRepository,
  ) {}

  async crm(crmId: string) {
    const organization = await this.organizations.findById(crmId)
    return organization?.type === 'crm' ? toCrmInfo(organization) : null
  }

  async agencyCrms(agencyId: string) {
    const crms: CrmInfo[] = []
    for (let page = 1; ; page++) {
      const { items, total } = await this.organizations.searchCrmsOfAgency(agencyId, { page, pageSize: PAGE_SIZE })
      crms.push(...items.map(toCrmInfo))
      if (crms.length >= total || items.length === 0) return crms
    }
  }

  async agreement(crmId: string) {
    const agreement = await this.agreements.findByCrm(crmId)
    if (!agreement) return null
    const { guaranteedLeadsPerMonth, adSpendCents, monthlyPriceCents, currency } = agreement
    return { guaranteedLeadsPerMonth, adSpendCents, monthlyPriceCents, currency }
  }

  async stages(crmId: string) {
    const stages = await this.pipelineStages.list(crmId)
    return [...stages].sort((first, second) => first.order - second.order).map(({ id, name }) => ({ id, name }))
  }

  intakeErrors(crmId: string, since: Date) {
    return this.intakeEvents.countErrors(crmId, since)
  }
}
