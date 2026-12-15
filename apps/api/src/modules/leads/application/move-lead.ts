import { Inject, Injectable } from '@nestjs/common'
import type { LeadChanges } from '@/modules/leads/domain/lead'
import { milestonesAfterMove, statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { leadIsDiscarded, leadNotFound, unknownStage } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/ports/lead-timeline'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/ports/pipeline-stages'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface MoveLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  stageId: string
  valueCents?: number | null
}

@Injectable()
export class MoveLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(PIPELINE_STAGES) private readonly stages: PipelineStages,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, leadId, actorId, stageId, valueCents }: MoveLeadCommand) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()
      if (lead.status === 'discarded') throw leadIsDiscarded()

      const stages = await this.stages.list(crmId)
      const stage = stages.find((candidate) => candidate.id === stageId)
      if (!stage) throw unknownStage()
      const fromStage = stages.find((candidate) => candidate.id === lead.stageId)

      const changes: LeadChanges = {
        stageId,
        status: statusForCategory(stage.category),
        milestones: milestonesAfterMove(lead.milestones, stage.category, new Date()),
        updatedBy: actorId,
      }
      if (valueCents !== undefined) changes.valueCents = valueCents

      const moved = await this.leads.update(crmId, leadId, changes)
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.moved',
        entityType: 'lead',
        entityId: leadId,
        changes: { fromStageId: lead.stageId, toStageId: stageId },
      })
      const data = { fromStage: fromStage?.name ?? null, toStage: stage.name, category: stage.category }
      await this.timeline.record({ crmId, leadId, actorId, event: 'stage_changed', data })
      return moved
    })
  }
}
