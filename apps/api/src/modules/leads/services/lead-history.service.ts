import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { EventOutbox } from '@/core/events/event-outbox'
import { type ActivityData, ActivityRepository, type LeadEvent, newEventActivity } from '@/modules/activities'
import type { Lead } from '@/modules/leads/entities/lead.entity'
import { LEAD_EVENTS, type LeadNotice, type LeadOwnerChange, type WonLead } from '@/modules/leads/events/lead.events'
import type { LeadFields, StageMove } from '@/modules/leads/types/lead.types'

@Injectable()
class LeadHistory {
  constructor(
    private readonly auditLog: AuditLog,
    private readonly activities: ActivityRepository,
    private readonly outbox: EventOutbox,
  ) {}

  async created(lead: Lead, actorId: string) {
    const { origin } = lead
    await this.audit(lead, actorId, 'lead.created', { origin })
    await this.addToTimeline(lead, actorId, 'lead_created', { origin })
    if (origin === 'csv') return

    await this.outbox.add(LEAD_EVENTS.created, noticeOf(lead, actorId))
    await this.notifyOwner(lead, actorId)
  }

  async edited(lead: Lead, changes: Partial<LeadFields>, actorId: string) {
    await this.audit(lead, actorId, 'lead.updated', { ...changes })
  }

  async ownerChanged(lead: Lead, fromOwnerId: string | null, actorId: string) {
    await this.addToTimeline(lead, actorId, 'owner_changed', { fromOwnerId, toOwnerId: lead.ownerId })
    await this.notifyOwner(lead, actorId)
  }

  async moved(lead: Lead, { fromStageId, fromStage, toStage }: StageMove, actorId: string) {
    await this.audit(lead, actorId, 'lead.moved', { fromStageId, toStageId: toStage.id })
    const data = { fromStage: fromStage?.name ?? null, toStage: toStage.name, category: toStage.category }
    await this.addToTimeline(lead, actorId, 'stage_changed', data)
  }

  async won({ crmId, id }: { crmId: string; id: string }, wonAt: Date) {
    const win: WonLead = { crmId, leadId: id, wonAt: wonAt.toISOString() }
    await this.outbox.add(LEAD_EVENTS.won, win)
  }

  async discarded(lead: Lead, actorId: string) {
    const data = { category: lead.discard?.category ?? null, reason: lead.discard?.reason ?? null }
    await this.audit(lead, actorId, 'lead.discarded', data)
    await this.addToTimeline(lead, actorId, 'lead_discarded', data)
  }

  async restored(lead: Lead, actorId: string) {
    await this.audit(lead, actorId, 'lead.restored', null)
    await this.addToTimeline(lead, actorId, 'lead_restored', {})
  }

  async deleted(lead: Lead, actorId: string) {
    await this.audit(lead, actorId, 'lead.deleted', null)
    await this.outbox.add(LEAD_EVENTS.deleted, { crmId: lead.crmId, leadId: lead.id })
  }

  async duplicateReceived(lead: { crmId: string; id: string }, actorId: string, data: ActivityData) {
    await this.addToTimeline(lead, actorId, 'duplicate_received', data)
  }

  private async audit(lead: Lead, actorId: string, action: string, changes: Record<string, unknown> | null) {
    await this.auditLog.record({ organizationId: lead.crmId, actorId, action, entityType: 'lead', entityId: lead.id, changes })
  }

  private async addToTimeline(lead: { crmId: string; id: string }, actorId: string, event: LeadEvent, data: ActivityData) {
    await this.activities.create(newEventActivity(lead.crmId, lead.id, actorId, event, data))
  }

  private async notifyOwner(lead: Lead, actorId: string) {
    if (!lead.ownerId) return
    const change: LeadOwnerChange = { ...noticeOf(lead, actorId), ownerId: lead.ownerId }
    await this.outbox.add(LEAD_EVENTS.ownerChanged, change)
  }
}

function noticeOf(lead: Lead, actorId: string): LeadNotice {
  return { crmId: lead.crmId, leadId: lead.id, leadName: lead.name, actorId }
}

export { LeadHistory }
