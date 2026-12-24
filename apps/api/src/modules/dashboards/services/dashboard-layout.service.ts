import { Inject, Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { CLOCK, type Clock } from '@/core/time/clock'
import { blockNotAllowed } from '@/modules/dashboards/errors/dashboard.errors'
import { canSeeBlock, placedLayoutOf, templateLayoutOf } from '@/modules/dashboards/helpers/dashboard-blocks.helper'
import { DashboardLayoutRepository } from '@/modules/dashboards/repositories/dashboard-layout.repository'
import type { DashboardLayout, LayoutBlock } from '@/modules/dashboards/types/dashboard-layout.types'
import { crmTypeOf, type Organization, type Role } from '@/modules/workspaces'

interface SaveLayoutCommand {
  actorId: string
  role: Role
  crm: Organization
  blocks: LayoutBlock[]
}

interface ResetLayoutCommand {
  actorId: string
  crm: Organization
}

@Injectable()
class DashboardLayoutService {
  constructor(
    private readonly layouts: DashboardLayoutRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async get(crm: Organization): Promise<DashboardLayout> {
    const saved = await this.layouts.findBlocks(crm.id)
    if (saved) return { blocks: placedLayoutOf(saved), isCustom: true }
    return { blocks: templateLayoutOf(crmTypeOf(crm)), isCustom: false }
  }

  async save({ actorId, role, crm, blocks }: SaveLayoutCommand): Promise<DashboardLayout> {
    if (!blocks.every((block) => canSeeBlock(role, block))) throw blockNotAllowed()

    return this.unitOfWork.run(async () => {
      await this.layouts.save({ crmId: crm.id, blocks, updatedBy: actorId, updatedAt: this.clock() })
      await this.record(actorId, crm, 'dashboard.layout_saved', { blocks: blocks.map((block) => block.kind) })
      return { blocks, isCustom: true }
    })
  }

  async reset({ actorId, crm }: ResetLayoutCommand): Promise<DashboardLayout> {
    return this.unitOfWork.run(async () => {
      await this.layouts.delete(crm.id)
      await this.record(actorId, crm, 'dashboard.layout_reset', {})
      return { blocks: templateLayoutOf(crmTypeOf(crm)), isCustom: false }
    })
  }

  private async record(actorId: string, crm: Organization, action: string, changes: Record<string, unknown>) {
    await this.auditLog.record({ organizationId: crm.id, actorId, action, entityType: 'dashboard', entityId: crm.id, changes })
  }
}

export { DashboardLayoutService, type ResetLayoutCommand, type SaveLayoutCommand }
