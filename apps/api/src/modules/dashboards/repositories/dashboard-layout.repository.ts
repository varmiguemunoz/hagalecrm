import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { DASHBOARD_LAYOUT_MODEL, type DashboardLayoutDocument } from '@/modules/dashboards/schemas/dashboard-layout.schema'
import type { StoredBlock } from '@/modules/dashboards/types/dashboard-layout.types'

interface SavedLayout {
  crmId: string
  blocks: StoredBlock[]
  updatedBy: string
  updatedAt: Date
}

@Injectable()
class DashboardLayoutRepository {
  constructor(@InjectModel(DASHBOARD_LAYOUT_MODEL) private readonly model: Model<DashboardLayoutDocument>) {}

  async findBlocks(crmId: string): Promise<StoredBlock[] | null> {
    const document = await this.model.findOne({ crmId: toObjectId(crmId) }).lean()
    return document ? document.blocks.map(({ id, kind, x, y, w, h }) => ({ id, kind, x, y, w, h })) : null
  }

  async save({ crmId, blocks, updatedBy, updatedAt }: SavedLayout) {
    await this.model.updateOne({ crmId: toObjectId(crmId) }, { $set: { blocks, updatedBy, updatedAt } }, { upsert: true })
  }

  async delete(crmId: string) {
    await this.model.deleteOne({ crmId: toObjectId(crmId) })
  }
}

export { DashboardLayoutRepository, type SavedLayout }
