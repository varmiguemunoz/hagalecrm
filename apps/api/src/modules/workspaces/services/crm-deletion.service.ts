import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { EventOutbox } from '@/core/events/event-outbox'
import { onlyAgencyDeletesClientCrm } from '@/modules/workspaces/errors/crm-deletion.errors'
import { CRM_EVENTS } from '@/modules/workspaces/events/crm.events'
import { isAgencyRole } from '@/modules/workspaces/helpers/membership.helper'
import { CrmAgreementRepository } from '@/modules/workspaces/repositories/crm-agreement.repository'
import { MembershipRepository } from '@/modules/workspaces/repositories/membership.repository'
import { OrganizationRepository } from '@/modules/workspaces/repositories/organization.repository'
import type { Organization } from '@/modules/workspaces/types/organization.types'

interface DeleteCrmCommand {
  actorId: string
  crm: Organization
}

@Injectable()
class CrmDeletionService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly agreements: CrmAgreementRepository,
    private readonly outbox: EventOutbox,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async delete({ actorId, crm }: DeleteCrmCommand) {
    await this.unitOfWork.run(async () => {
      await this.assertCanDelete(actorId, crm)
      await this.agreements.deleteAllOfCrm(crm.id)
      await this.memberships.removeAllOf(crm.id)
      await this.organizations.delete(crm.id)
      await this.auditLog.record({
        organizationId: crm.parentAgencyId ?? crm.id,
        actorId,
        action: 'crm.deleted',
        entityType: 'organization',
        entityId: crm.id,
        changes: { name: crm.name },
      })
      await this.outbox.add(CRM_EVENTS.deleted, { crmId: crm.id })
    })
  }

  private async assertCanDelete(actorId: string, crm: Organization) {
    if (!crm.parentAgencyId) return

    const memberships = await this.memberships.listByUser(actorId)
    const isAgencyPerson = memberships.some(
      (membership) => membership.organizationId === crm.parentAgencyId && isAgencyRole(membership.role),
    )
    if (!isAgencyPerson) throw onlyAgencyDeletesClientCrm()
  }
}

export { CrmDeletionService, type DeleteCrmCommand }
