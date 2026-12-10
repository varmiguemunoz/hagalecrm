import { statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { unknownStage } from '@/modules/leads/domain/lead-rules'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { Stage, StageDraft } from '@/modules/pipelines/domain/stage'
import type { StageRepository } from '@/modules/pipelines/domain/stage.repository'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface SaveStagesPorts {
  stages: StageRepository
  leads: LeadRepository
  auditLog: AuditLog
  unitOfWork: UnitOfWork
}

export interface SaveStagesCommand {
  crmId: string
  actorId: string
  drafts: StageDraft[]
}

function assertStartsOpen(drafts: StageDraft[]) {
  const first = drafts[0]
  if (!first || statusForCategory(first.category) !== 'open') {
    throw new DomainError('INVALID', 'The first stage must be an open stage')
  }
}

export class SaveStages {
  constructor(private readonly ports: SaveStagesPorts) {}

  async execute({ crmId, actorId, drafts }: SaveStagesCommand) {
    return this.ports.unitOfWork.run(async () => {
      assertStartsOpen(drafts)
      const current = await this.ports.stages.listByCrm(crmId)
      const currentIds = new Set(current.map((stage) => stage.id))
      if (drafts.some((draft) => draft.id !== null && !currentIds.has(draft.id))) throw unknownStage()

      const saved = await this.ports.stages.replaceAll(crmId, drafts)
      await this.moveLeadsOutOfRemovedStages(crmId, current, saved)
      for (const stage of saved) await this.ports.leads.syncStatusInStage(crmId, stage.id, statusForCategory(stage.category))

      await this.ports.auditLog.record({
        organizationId: crmId,
        actorId,
        action: 'pipeline.saved',
        entityType: 'pipeline',
        entityId: crmId,
        changes: { stages: saved.map(({ name, category }) => ({ name, category })) },
      })
      return saved
    })
  }

  private async moveLeadsOutOfRemovedStages(crmId: string, before: Stage[], after: Stage[]) {
    const keptIds = new Set(after.map((stage) => stage.id))
    const removedIds = before.filter((stage) => !keptIds.has(stage.id)).map((stage) => stage.id)
    const firstStage = after[0]
    if (removedIds.length === 0 || !firstStage) return

    await this.ports.leads.moveAllToStage(crmId, removedIds, firstStage.id)
  }
}
