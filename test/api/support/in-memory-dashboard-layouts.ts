import { DashboardLayoutRepository, type SavedLayout } from '@/modules/dashboards/repositories/dashboard-layout.repository'
import type { StoredBlock } from '@/modules/dashboards/types/dashboard-layout.types'

export class InMemoryDashboardLayoutRepository extends DashboardLayoutRepository {
  readonly saved = new Map<string, SavedLayout>()

  constructor() {
    super(null as never)
  }

  override async findBlocks(crmId: string): Promise<StoredBlock[] | null> {
    return this.saved.get(crmId)?.blocks ?? null
  }

  override async save(layout: SavedLayout) {
    this.saved.set(layout.crmId, layout)
  }

  override async delete(crmId: string) {
    this.saved.delete(crmId)
  }
}
