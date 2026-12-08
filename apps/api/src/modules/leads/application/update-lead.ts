import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import { type Lead, type LeadFields, normalizeLeadFields } from '@/modules/leads/domain/lead'
import type { LeadDirectory } from '@/modules/leads/domain/lead-directory'
import type { LeadNotifier } from '@/modules/leads/domain/lead-notifier'
import {
  assertDirectoryLinks,
  assertOwnerBelongsToCrm,
  duplicateLeadError,
  duplicateQueryFor,
  leadNotFound,
} from '@/modules/leads/domain/lead-rules'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface UpdateLeadCommand {
  crmId: string
  leadId: string
  actorId: string
  changes: Partial<LeadFields>
}

export interface UpdateLeadPorts {
  leads: LeadRepository
  people: CrmPeople
  auditLog: AuditLog
  timeline: LeadTimeline
  directory: LeadDirectory
  notifier: LeadNotifier
  unitOfWork: UnitOfWork
}

export class UpdateLead {
  constructor(private readonly ports: UpdateLeadPorts) {}

  async execute({ crmId, leadId, actorId, changes }: UpdateLeadCommand) {
    return this.ports.unitOfWork.run(async () => {
      const lead = await this.ports.leads.findById(crmId, leadId)
      if (!lead) throw leadNotFound()

      const normalized = normalizeLeadFields(changes)
      await this.assertValid(lead, normalized)

      const updated = await this.ports.leads.update(crmId, leadId, { ...normalized, updatedBy: actorId })
      await this.ports.auditLog.record({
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
    const existing = await this.ports.leads.findDuplicate(lead.crmId, duplicateQueryFor(contact, lead.id))
    if (existing) throw duplicateLeadError(existing)
    if ('ownerId' in changes) assertOwnerBelongsToCrm(changes.ownerId, await this.ports.people.list(lead.crmId))
    await assertDirectoryLinks(lead.crmId, changes, this.ports.directory)
  }

  private async recordOwnerChange(before: Lead, after: Lead, actorId: string) {
    const { crmId, id: leadId } = after
    const data = { fromOwnerId: before.ownerId, toOwnerId: after.ownerId }
    await this.ports.timeline.record({ crmId, leadId, actorId, event: 'owner_changed', data })
    if (after.ownerId) await this.ports.notifier.ownerChanged({ crmId, leadId, leadName: after.name, actorId }, after.ownerId)
  }
}
