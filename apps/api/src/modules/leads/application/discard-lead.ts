import { Inject, Injectable } from '@nestjs/common'
import type { DiscardCategory } from '@/modules/leads/domain/lead'
import { leadNotFound } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/ports/lead-timeline'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface DiscardLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  category: DiscardCategory
  reason: string | null
}

@Injectable()
export class DiscardLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, leadId, actorId, category, reason }: DiscardLeadCommand) {
    return this.unitOfWork.run(async () => {
      if (!(await this.leads.findById(crmId, leadId))) throw leadNotFound()

      const lead = await this.leads.update(crmId, leadId, {
        status: 'discarded',
        discard: { category, reason, discardedAt: new Date() },
        updatedBy: actorId,
      })
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.discarded',
        entityType: 'lead',
        entityId: leadId,
        changes: { category, reason },
      })
      await this.timeline.record({ crmId, leadId, actorId, event: 'lead_discarded', data: { category, reason } })
      return lead
    })
  }
}
