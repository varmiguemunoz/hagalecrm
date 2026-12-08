import { assertCrmOfAgency } from '@/modules/organizations/domain/agency-crm'
import { assertValidAgreement, type CrmAgreementTerms } from '@/modules/organizations/domain/crm-agreement'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface SaveCrmAgreementCommand {
  actorId: string
  agencyId: string
  crmId: string
  terms: CrmAgreementTerms
}

export class SaveCrmAgreement {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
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
