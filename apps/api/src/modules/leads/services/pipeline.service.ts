import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { statusForCategory } from '@/modules/leads/helpers/stage-progress.helper'
import { firstStageMustBeOpen, unknownStage } from '@/modules/leads/errors/lead.errors'
import type { BoardFilter } from '@/modules/leads/helpers/lead-filter.helper'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import { type Stage, type StageDraft, StageRepository } from '@/modules/pipelines'

const BOARD_COLUMN_LIMIT = 50

@Injectable()
class PipelineService {
  constructor(
    private readonly stages: StageRepository,
    private readonly leads: LeadRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async board(crmId: string, filter: BoardFilter) {
    const stages = await this.stages.listByCrm(crmId)

    return Promise.all(
      stages.map(async (stage) => {
        const { items, total } = await this.leads.boardColumn(crmId, stage.id, filter, BOARD_COLUMN_LIMIT)
        return { stageId: stage.id, total, leads: items }
      }),
    )
  }

  saveStages(crmId: string, actorId: string, drafts: StageDraft[]) {
    return this.unitOfWork.run(async () => {
      assertStartsOpen(drafts)
      const current = await this.stages.listByCrm(crmId)
      assertStagesExist(drafts, current)

      const saved = await this.stages.replaceAll(crmId, drafts)
      await this.moveLeadsOutOfRemovedStages(crmId, current, saved)
      for (const stage of saved) await this.leads.syncStatusInStage(crmId, stage.id, statusForCategory(stage.category))

      await this.auditLog.record({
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

    await this.leads.moveAllToStage(crmId, removedIds, firstStage.id)
  }
}

function assertStartsOpen(drafts: StageDraft[]) {
  const first = drafts[0]
  if (!first || statusForCategory(first.category) !== 'open') throw firstStageMustBeOpen()
}

function assertStagesExist(drafts: StageDraft[], current: Stage[]) {
  const currentIds = new Set(current.map((stage) => stage.id))
  if (drafts.some((draft) => draft.id !== null && !currentIds.has(draft.id))) throw unknownStage()
}

export { PipelineService }
