import type { LeadChanges } from '@/modules/leads/domain/lead'
import { milestonesAfterMove, statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { leadIsDiscarded, leadNotFound, unknownStage } from '@/modules/leads/domain/lead-rules'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface MoveLeadPorts {
  leads: LeadRepository
  stages: PipelineStages
  auditLog: AuditLog
  timeline: LeadTimeline
  unitOfWork: UnitOfWork
}

export interface MoveLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  stageId: string
  valueCents?: number | null
}

export class MoveLead {
  constructor(private readonly ports: MoveLeadPorts) {}

  async execute({ crmId, leadId, actorId, stageId, valueCents }: MoveLeadCommand) {
    return this.ports.unitOfWork.run(async () => {
      const lead = await this.ports.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()
      if (lead.status === 'discarded') throw leadIsDiscarded()

      const stages = await this.ports.stages.list(crmId)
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

      const moved = await this.ports.leads.update(crmId, leadId, changes)
      await this.ports.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.moved',
        entityType: 'lead',
        entityId: leadId,
        changes: { fromStageId: lead.stageId, toStageId: stageId },
      })
      const data = { fromStage: fromStage?.name ?? null, toStage: stage.name, category: stage.category }
      await this.ports.timeline.record({ crmId, leadId, actorId, event: 'stage_changed', data })
      return moved
    })
  }
}
