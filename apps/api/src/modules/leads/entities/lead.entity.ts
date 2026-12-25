import type { EntityData } from '@/core/database/entity-data'
import { normalizeContact } from '@/modules/leads/helpers/contact.helper'
import { milestonesAfterMove, NO_MILESTONES, statusForCategory } from '@/modules/leads/helpers/stage-progress.helper'
import { leadIsDiscarded, leadNotDiscarded, unknownStage } from '@/modules/leads/errors/lead.errors'
import type {
  AdClick,
  DiscardCategory,
  LeadCurrency,
  LeadDiscard,
  LeadFields,
  LeadMilestones,
  LeadOrigin,
  LeadStatus,
  StageMove,
} from '@/modules/leads/types/lead.types'
import type { Stage } from '@/modules/pipelines'

type LeadData = EntityData<Lead>
type NewLead = Omit<LeadData, 'id' | 'createdAt' | 'updatedAt'>

interface NewLeadInput {
  crmId: string
  actorId: string
  origin: LeadOrigin
  stage: Stage | null
  fields: LeadFields
  now: Date
}

class Lead {
  readonly id: string
  readonly crmId: string
  readonly name: string
  readonly company: string | null
  readonly phone: string | null
  readonly email: string | null
  readonly city: string | null
  readonly source: string | null
  readonly campaign: string | null
  readonly valueCents: number | null
  readonly currency: LeadCurrency
  readonly ownerId: string | null
  readonly attributes: Record<string, string>
  readonly adClick: AdClick | null
  readonly origin: LeadOrigin
  readonly stageId: string | null
  readonly status: LeadStatus
  readonly milestones: LeadMilestones
  readonly discard: LeadDiscard | null
  readonly createdBy: string
  readonly updatedBy: string
  readonly createdAt: Date
  readonly updatedAt: Date

  constructor(data: LeadData) {
    Object.assign(this, data)
  }

  static createNew({ crmId, actorId, origin, stage, fields, now }: NewLeadInput): NewLead {
    return {
      ...normalizeContact(fields),
      adClick: fields.adClick ?? null,
      crmId,
      origin,
      stageId: stage?.id ?? null,
      status: stage ? statusForCategory(stage.category) : 'open',
      milestones: stage ? milestonesAfterMove(NO_MILESTONES, stage.category, now) : NO_MILESTONES,
      discard: null,
      createdBy: actorId,
      updatedBy: actorId,
    }
  }

  edit(changes: Partial<LeadFields>, actorId: string) {
    const normalized = normalizeContact(changes)
    this.change({ ...normalized, updatedBy: actorId })
    return normalized
  }

  setValue(valueCents: number | null, actorId: string) {
    this.change({ valueCents, updatedBy: actorId })
  }

  moveTo(stageId: string, stages: Stage[], actorId: string, now: Date): StageMove {
    if (this.status === 'discarded') throw leadIsDiscarded()
    const toStage = stages.find((stage) => stage.id === stageId)
    if (!toStage) throw unknownStage()

    const fromStageId = this.stageId
    this.change({
      stageId,
      status: statusForCategory(toStage.category),
      milestones: milestonesAfterMove(this.milestones, toStage.category, now),
      updatedBy: actorId,
    })
    return { fromStageId, fromStage: stages.find((stage) => stage.id === fromStageId) ?? null, toStage }
  }

  discardAs(category: DiscardCategory, reason: string | null, actorId: string, now: Date) {
    this.change({ status: 'discarded', discard: { category, reason, discardedAt: now }, updatedBy: actorId })
  }

  restore(stages: Stage[], actorId: string) {
    const stage = stages.find((candidate) => candidate.id === this.stageId)
    this.change({ status: stage ? statusForCategory(stage.category) : 'open', discard: null, updatedBy: actorId })
  }

  assertCanBeDeleted() {
    if (this.status !== 'discarded') throw leadNotDiscarded()
  }

  private change(changes: Partial<LeadData>) {
    Object.assign(this, changes)
  }
}

export { Lead, type LeadData, type NewLead }
