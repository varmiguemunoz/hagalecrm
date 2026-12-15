import { Inject, Injectable } from '@nestjs/common'
import { statusForCategory } from '@/modules/leads/domain/lead-pipeline'
import { unknownStage } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { type Stage, type StageDraft, STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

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

@Injectable()
export class SaveStages {
  constructor(
    @Inject(STAGE_REPOSITORY) private readonly stages: StageRepository,
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, actorId, drafts }: SaveStagesCommand) {
    return this.unitOfWork.run(async () => {
      assertStartsOpen(drafts)
      const current = await this.stages.listByCrm(crmId)
      const currentIds = new Set(current.map((stage) => stage.id))
      if (drafts.some((draft) => draft.id !== null && !currentIds.has(draft.id))) throw unknownStage()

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
