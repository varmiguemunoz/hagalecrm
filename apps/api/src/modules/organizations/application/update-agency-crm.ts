import { assertCrmOfAgency } from '@/modules/organizations/domain/agency-crm'
import type { OrganizationStatus } from '@/modules/organizations/domain/organization'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface UpdateAgencyCrmCommand {
  actorId: string
  agencyId: string
  crmId: string
  changes: { name?: string; status?: OrganizationStatus }
}

export class UpdateAgencyCrm {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ actorId, agencyId, crmId, changes }: UpdateAgencyCrmCommand) {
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
