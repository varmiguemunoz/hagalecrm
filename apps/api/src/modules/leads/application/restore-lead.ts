import { Inject, Injectable } from '@nestjs/common'
import type { Lead, LeadStatus } from '@/modules/leads/domain/lead'
import { statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { leadNotFound } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/ports/lead-timeline'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/ports/pipeline-stages'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

@Injectable()
export class RestoreLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(PIPELINE_STAGES) private readonly stages: PipelineStages,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
