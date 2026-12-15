import { Inject, Injectable } from '@nestjs/common'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/ports/crm-people'
import { EMPTY_MILESTONES, type LeadFields, type LeadOrigin, normalizeLeadFields } from '@/modules/leads/domain/lead'
import { assertOwnerBelongsToCrm, duplicateLeadError, duplicateQueryFor } from '@/modules/leads/domain/lead-rules'
import { LEAD_NOTIFIER, type LeadNotice, type LeadNotifier } from '@/modules/leads/ports/lead-notifier'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/ports/lead-timeline'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/ports/pipeline-stages'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface CreateLeadCommand {
  crmId: string
  actorId: string
  origin: LeadOrigin
  fields: LeadFields
}

@Injectable()
export class CreateLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(PIPELINE_STAGES) private readonly stages: PipelineStages,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(LEAD_NOTIFIER) private readonly notifier: LeadNotifier,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, actorId, origin, fields }: CreateLeadCommand) {
    return this.unitOfWork.run(async () => {
      const normalized = normalizeLeadFields(fields)
      await this.assertNotDuplicate(crmId, normalized)
      assertOwnerBelongsToCrm(normalized.ownerId, await this.people.list(crmId))

      const lead = await this.leads.create({
        ...normalized,
        crmId,
        origin,
        stageId: await this.firstStageId(crmId),
        status: 'open',
        milestones: EMPTY_MILESTONES,
        discard: null,
        createdBy: actorId,
        updatedBy: actorId,
      })
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.created',
        entityType: 'lead',
        entityId: lead.id,
        changes: { origin },
      })
      await this.timeline.record({ crmId, leadId: lead.id, actorId, event: 'lead_created', data: { origin } })
      await this.notify({ crmId, leadId: lead.id, leadName: lead.name, actorId }, origin, lead.ownerId)
      return lead
    })
  }

  async findDuplicate(crmId: string, fields: Pick<LeadFields, 'email' | 'phone'>) {
    return this.leads.findDuplicate(crmId, duplicateQueryFor(normalizeLeadFields(fields)))
  }

  private async assertNotDuplicate(crmId: string, fields: Pick<LeadFields, 'email' | 'phone'>) {
    const existing = await this.leads.findDuplicate(crmId, duplicateQueryFor(fields))
    if (existing) throw duplicateLeadError(existing)
  }

  private async notify(notice: LeadNotice, origin: LeadOrigin, ownerId: string | null) {
    if (origin === 'csv') return
    await this.notifier.leadCreated(notice, origin)
    if (ownerId) await this.notifier.ownerChanged(notice, ownerId)
  }

  private async firstStageId(crmId: string) {
    const stages = await this.stages.list(crmId)
    const sorted = [...stages].sort((first, second) => first.order - second.order)
    return sorted[0]?.id ?? null
  }
}
