import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { ActivityRepository } from '@/modules/activities'
import { LeadHistory } from '@/modules/leads/services/lead-history.service'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import type { DiscardCategory } from '@/modules/leads/types/lead.types'
import { StageRepository } from '@/modules/pipelines'

interface LeadAction {
  crmId: string
  leadId: string
  actorId: string
}

interface MoveLead extends LeadAction {
  stageId: string
  valueCents?: number | null
}

interface DiscardLead extends LeadAction {
  category: DiscardCategory
  reason: string | null
}

@Injectable()
class LeadStatusService {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: StageRepository,
    private readonly history: LeadHistory,
    private readonly activities: ActivityRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  move({ crmId, leadId, actorId, stageId, valueCents }: MoveLead) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.getById(crmId, leadId)
      const wasWon = lead.status === 'won'
      const stageMove = lead.moveTo(stageId, await this.stages.listByCrm(crmId), actorId, new Date())
      if (valueCents !== undefined) lead.setValue(valueCents, actorId)

      const saved = await this.leads.save(lead)
      await this.history.moved(saved, stageMove, actorId)
      if (!wasWon && saved.milestones.wonAt) await this.history.won(saved, saved.milestones.wonAt)
      return saved
    })
  }

  discard({ crmId, leadId, actorId, category, reason }: DiscardLead) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.getById(crmId, leadId)
      lead.discardAs(category, reason, actorId, new Date())

      const saved = await this.leads.save(lead)
      await this.history.discarded(saved, actorId)
      return saved
    })
  }

  restore({ crmId, leadId, actorId }: LeadAction) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.getById(crmId, leadId)
      lead.restore(await this.stages.listByCrm(crmId), actorId)

      const saved = await this.leads.save(lead)
      await this.history.restored(saved, actorId)
      return saved
    })
  }

  delete({ crmId, leadId, actorId }: LeadAction) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.getById(crmId, leadId)
      lead.assertCanBeDeleted()

      await this.leads.delete(lead)
      await this.activities.deleteAllOfLead(crmId, leadId)
      await this.history.deleted(lead, actorId)
    })
  }
}

export { LeadStatusService }
