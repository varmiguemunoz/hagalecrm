import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { assertCrmOfAgency } from '@/modules/workspaces/helpers/agency-crm.helper'
import { assertValidAgreement } from '@/modules/workspaces/helpers/crm-agreement.helper'
import { assertCanOnboard } from '@/modules/workspaces/helpers/onboarding.helper'
import { CrmAgreementRepository } from '@/modules/workspaces/repositories/crm-agreement.repository'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { CrmAgreementTerms, CrmWithAgreement } from '@/modules/workspaces/types/crm-agreement.types'
import type { CrmSearch, CrmType, Organization, OrganizationStatus } from '@/modules/workspaces/types/organization.types'

interface CreateStandaloneCrmCommand {
  userId: string
  name: string
  crmType: CrmType
}

interface CreateAgencyCrmCommand {
  actorId: string
  agencyId: string
  name: string
  crmType: CrmType
  agreement: CrmAgreementTerms | null
}

interface ChangeCrmTypeCommand {
  actorId: string
  crm: Organization
  crmType: CrmType
}

interface UpdateAgencyCrmCommand {
  actorId: string
  agencyId: string
  crmId: string
  changes: { name?: string; status?: OrganizationStatus }
}

@Injectable()
class CrmsService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async createStandalone({ userId, name, crmType }: CreateStandaloneCrmCommand) {
    return this.unitOfWork.run(async () => {
      assertCanOnboard(await this.memberships.listByUser(userId))

      const crm = await this.organizations.create({ type: 'crm', name, status: 'active', parentAgencyId: null, crmType })
      await this.memberships.save({ userId, organizationId: crm.id, role: 'admin' })
      await this.auditLog.record({
        organizationId: crm.id,
        actorId: userId,
        action: 'crm.created',
        entityType: 'organization',
        entityId: crm.id,
        changes: { name, crmType },
      })

      return crm
    })
  }

  async createForAgency({ actorId, agencyId, name, crmType, agreement }: CreateAgencyCrmCommand) {
    return this.unitOfWork.run(async () => {
      if (agreement) assertValidAgreement(agreement)

      const crm = await this.organizations.create({ type: 'crm', name, status: 'active', parentAgencyId: agencyId, crmType })
      const savedAgreement = agreement ? await this.agreements.save(crm.id, agreement) : null
      await this.auditLog.record({
        organizationId: agencyId,
        actorId,
        action: 'agency.crm_created',
        entityType: 'organization',
        entityId: crm.id,
        changes: { name, crmType, agreement },
      })

      return { crm, agreement: savedAgreement }
    })
  }

  async changeType({ actorId, crm, crmType }: ChangeCrmTypeCommand) {
    const previousType = crm.crmType
    return this.unitOfWork.run(async () => {
      const updated = await this.organizations.update(crm.id, { crmType })
      await this.auditLog.record({
        organizationId: crm.id,
        actorId,
        action: 'crm.type_changed',
        entityType: 'organization',
        entityId: crm.id,
        changes: { from: previousType, to: crmType },
      })
      return updated
    })
  }

  async findForAgency(agencyId: string, crmId: string) {
    const crm = await this.organizations.findById(crmId)
    assertCrmOfAgency(crm, agencyId)

    return { crm, agreement: await this.agreements.findByCrm(crm.id) }
  }

  async listForAgency(agencyId: string, search: CrmSearch) {
    const { items, total } = await this.organizations.searchCrmsOfAgency(agencyId, search)
    const agreements = await this.agreements.findByCrms(items.map((crm) => crm.id))

    const withAgreements: CrmWithAgreement[] = items.map((crm) => ({
      crm,
      agreement: agreements.find((agreement) => agreement.crmId === crm.id) ?? null,
    }))

    return { items: withAgreements, total }
  }

  async updateForAgency({ actorId, agencyId, crmId, changes }: UpdateAgencyCrmCommand) {
    return this.unitOfWork.run(async () => {
      assertCrmOfAgency(await this.organizations.findById(crmId), agencyId)

      const crm = await this.organizations.update(crmId, changes)
      await this.auditLog.record({
        organizationId: agencyId,
        actorId,
        action: 'agency.crm_updated',
        entityType: 'organization',
        entityId: crmId,
        changes,
      })

      return crm
    })
  }
}

export { type ChangeCrmTypeCommand, CrmsService, type CreateAgencyCrmCommand, type CreateStandaloneCrmCommand, type UpdateAgencyCrmCommand }
