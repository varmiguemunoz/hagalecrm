import { Inject, Injectable } from '@nestjs/common'
import { assertCrmOfAgency } from '@/modules/workspaces/domain/agency-crm'
import type { OrganizationStatus } from '@/modules/workspaces/domain/organization'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces/ports/organization.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface UpdateAgencyCrmCommand {
  actorId: string
  agencyId: string
  crmId: string
  changes: { name?: string; status?: OrganizationStatus }
}

@Injectable()
export class UpdateAgencyCrm {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
