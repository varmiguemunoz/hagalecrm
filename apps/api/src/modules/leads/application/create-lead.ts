import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import { EMPTY_MILESTONES, type LeadFields, type LeadOrigin, normalizeLeadFields } from '@/modules/leads/domain/lead'
import { assertDirectoryLinks, assertOwnerBelongsToCrm, duplicateLeadError, duplicateQueryFor } from '@/modules/leads/domain/lead-rules'
import type { LeadDirectory } from '@/modules/leads/domain/lead-directory'
import type { LeadNotice, LeadNotifier } from '@/modules/leads/domain/lead-notifier'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface CreateLeadCommand {
  crmId: string
  actorId: string
  origin: LeadOrigin
  fields: LeadFields
}

export interface CreateLeadPorts {
  leads: LeadRepository
  stages: PipelineStages
  people: CrmPeople
  auditLog: AuditLog
  timeline: LeadTimeline
  directory: LeadDirectory
  notifier: LeadNotifier
  unitOfWork: UnitOfWork
}

export class CreateLead {
  constructor(private readonly ports: CreateLeadPorts) {}

  async execute({ crmId, actorId, origin, fields }: CreateLeadCommand) {
    return this.ports.unitOfWork.run(async () => {
      const normalized = normalizeLeadFields(fields)
      await this.assertNotDuplicate(crmId, normalized)
      assertOwnerBelongsToCrm(normalized.ownerId, await this.ports.people.list(crmId))
      await assertDirectoryLinks(crmId, normalized, this.ports.directory)

      const lead = await this.ports.leads.create({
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
      await this.ports.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.created',
        entityType: 'lead',
        entityId: lead.id,
        changes: { origin },
      })
      await this.ports.timeline.record({ crmId, leadId: lead.id, actorId, event: 'lead_created', data: { origin } })
      await this.notify({ crmId, leadId: lead.id, leadName: lead.name, actorId }, origin, lead.ownerId)
      return lead
    })
  }

  async findDuplicate(crmId: string, fields: Pick<LeadFields, 'email' | 'phone'>) {
    return this.ports.leads.findDuplicate(crmId, duplicateQueryFor(normalizeLeadFields(fields)))
  }

  private async assertNotDuplicate(crmId: string, fields: Pick<LeadFields, 'email' | 'phone'>) {
    const existing = await this.ports.leads.findDuplicate(crmId, duplicateQueryFor(fields))
    if (existing) throw duplicateLeadError(existing)
  }

  private async notify(notice: LeadNotice, origin: LeadOrigin, ownerId: string | null) {
    if (origin === 'csv') return
    await this.ports.notifier.leadCreated(notice, origin)
    if (ownerId) await this.ports.notifier.ownerChanged(notice, ownerId)
  }

  private async firstStageId(crmId: string) {
    const stages = await this.ports.stages.list(crmId)
    const sorted = [...stages].sort((first, second) => first.order - second.order)
    return sorted[0]?.id ?? null
  }
}
