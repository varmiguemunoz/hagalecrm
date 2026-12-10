import type { DiscardCategory, Lead, LeadStatus } from '@/modules/leads/domain/lead'
import { statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { assertCanDelete, leadNotFound } from '@/modules/leads/domain/lead-rules'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface DiscardLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  category: DiscardCategory
  reason: string | null
}

export class DiscardLead {
  constructor(
    private readonly leads: LeadRepository,
    private readonly auditLog: AuditLog,
    private readonly timeline: LeadTimeline,
    private readonly unitOfWork: UnitOfWork,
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

export class RestoreLead {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: PipelineStages,
    private readonly auditLog: AuditLog,
    private readonly timeline: LeadTimeline,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, leadId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()

      const restored = await this.leads.update(crmId, leadId, {
        status: await this.statusFromStage(lead),
        discard: null,
        updatedBy: actorId,
      })
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.restored',
        entityType: 'lead',
        entityId: leadId,
        changes: null,
      })
      await this.timeline.record({ crmId, leadId, actorId, event: 'lead_restored', data: {} })
      return restored
    })
  }

  private async statusFromStage(lead: Lead): Promise<LeadStatus> {
    const stage = (await this.stages.list(lead.crmId)).find((candidate) => candidate.id === lead.stageId)
    return stage ? statusForCategory(stage.category) : 'open'
  }
}

export class DeleteLead {
  constructor(
    private readonly leads: LeadRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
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
