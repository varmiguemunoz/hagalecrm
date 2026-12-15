import { Inject, Injectable } from '@nestjs/common'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/ports/crm-people'
import { type Lead, type LeadFields, normalizeLeadFields } from '@/modules/leads/domain/lead'
import { LEAD_NOTIFIER, type LeadNotifier } from '@/modules/leads/ports/lead-notifier'
import { assertOwnerBelongsToCrm, duplicateLeadError, duplicateQueryFor, leadNotFound } from '@/modules/leads/domain/lead-rules'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/ports/lead-timeline'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface UpdateLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  changes: Partial<LeadFields>
}

@Injectable()
export class UpdateLead {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(LEAD_NOTIFIER) private readonly notifier: LeadNotifier,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, leadId, actorId, changes }: UpdateLeadCommand) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()

      const normalized = normalizeLeadFields(changes)
      await this.assertValid(lead, normalized)

      const updated = await this.leads.update(crmId, leadId, { ...normalized, updatedBy: actorId })
      await this.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'lead.updated',
        entityType: 'lead',
        entityId: leadId,
        changes: { ...normalized },
      })
      if (updated.ownerId !== lead.ownerId) await this.recordOwnerChange(lead, updated, actorId)
      return updated
    })
  }

  private async assertValid(lead: Lead, changes: Partial<LeadFields>) {
    const contact = {
      email: 'email' in changes ? (changes.email ?? null) : lead.email,
      phone: 'phone' in changes ? (changes.phone ?? null) : lead.phone,
    }
    const existing = await this.leads.findDuplicate(lead.crmId, duplicateQueryFor(contact, lead.id))
    if (existing) throw duplicateLeadError(existing)
    if ('ownerId' in changes) assertOwnerBelongsToCrm(changes.ownerId, await this.people.list(lead.crmId))
  }

  private async recordOwnerChange(before: Lead, after: Lead, actorId: string) {
    const { crmId, id: leadId } = after
    const data = { fromOwnerId: before.ownerId, toOwnerId: after.ownerId }
    await this.timeline.record({ crmId, leadId, actorId, event: 'owner_changed', data })
    if (after.ownerId) await this.notifier.ownerChanged({ crmId, leadId, leadName: after.name, actorId }, after.ownerId)
  }
}
