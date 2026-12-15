import { Inject, Injectable } from '@nestjs/common'
import { assertCanDelete, leadNotFound } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class DeleteLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, leadId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()
      assertCanDelete(lead)

      await this.leads.softDelete(crmId, leadId, actorId)
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.deleted',
        entityType: 'lead',
        entityId: leadId,
        changes: null,
      })
    })
  }
}
