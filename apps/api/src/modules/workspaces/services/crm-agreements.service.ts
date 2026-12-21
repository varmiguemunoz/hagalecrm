import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { assertCrmOfAgency } from '@/modules/workspaces/helpers/agency-crm.helper'
import { assertValidAgreement } from '@/modules/workspaces/helpers/crm-agreement.helper'
import { CrmAgreementRepository } from '@/modules/workspaces/repositories/crm-agreement.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { CrmAgreementTerms } from '@/modules/workspaces/types/crm-agreement.types'

interface SaveCrmAgreementCommand {
  actorId: string
  agencyId: string
  crmId: string
  terms: CrmAgreementTerms
}

@Injectable()
class CrmAgreementsService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async save({ actorId, agencyId, crmId, terms }: SaveCrmAgreementCommand) {
    return this.unitOfWork.run(async () => {
      assertCrmOfAgency(await this.organizations.findById(crmId), agencyId)
      assertValidAgreement(terms)

      const agreement = await this.agreements.save(crmId, terms)
      await this.auditLog.record({
        organizationId: agencyId,
        actorId,
        action: 'agency.agreement_saved',
        entityType: 'crm_agreement',
        entityId: crmId,
        changes: { ...terms },
      })

      return agreement
    })
  }
}

export { CrmAgreementsService, type SaveCrmAgreementCommand }
