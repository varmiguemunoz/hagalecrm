import { Inject, Injectable } from '@nestjs/common'
import { assertValidAgreement, type CrmAgreementTerms } from '@/modules/workspaces/domain/crm-agreement'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/workspaces/ports/crm-agreement.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface CreateAgencyCrmCommand {
  actorId: string
  agencyId: string
  name: string
  agreement: CrmAgreementTerms | null
}

@Injectable()
export class CreateAgencyCrm {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(CRM_AGREEMENT_REPOSITORY) private readonly agreements: CrmAgreementRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, agencyId, name, agreement }: CreateAgencyCrmCommand) {
    return this.unitOfWork.run(async () => {
      if (agreement) assertValidAgreement(agreement)

      const crm = await this.organizations.create({ type: 'crm', name, status: 'active', parentAgencyId: agencyId })
      const savedAgreement = agreement ? await this.agreements.save(crm.id, agreement) : null
      await this.auditLog.record({
        organizationId: agencyId,
        actorId,
        action: 'agency.crm_created',
        entityType: 'organization',
        entityId: crm.id,
        changes: { name, agreement },
      })

      return { crm, agreement: savedAgreement }
    })
  }
}
