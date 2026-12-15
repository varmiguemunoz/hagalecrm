import { Inject, Injectable } from '@nestjs/common'
import { assertCrmOfAgency } from '@/modules/workspaces/domain/agency-crm'
import { assertValidAgreement, type CrmAgreementTerms } from '@/modules/workspaces/domain/crm-agreement'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/workspaces/ports/crm-agreement.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface SaveCrmAgreementCommand {
  actorId: string
  agencyId: string
  crmId: string
  terms: CrmAgreementTerms
}

@Injectable()
export class SaveCrmAgreement {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, agencyId, crmId, terms }: SaveCrmAgreementCommand) {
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
