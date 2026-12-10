import { assertValidAgreement, type CrmAgreementTerms } from '@/modules/organizations/domain/crm-agreement'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface CreateAgencyCrmCommand {
  actorId: string
  agencyId: string
  name: string
  agreement: CrmAgreementTerms | null
}

export class CreateAgencyCrm {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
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
