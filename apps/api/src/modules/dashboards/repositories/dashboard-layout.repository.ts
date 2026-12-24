import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { DASHBOARD_LAYOUT_MODEL, type DashboardLayoutDocument } from '@/modules/dashboards/schemas/dashboard-layout.schema'
import type { LayoutBlock } from '@/modules/dashboards/types/dashboard-layout.types'

interface SavedLayout {
  crmId: string
  blocks: LayoutBlock[]
  updatedBy: string
  updatedAt: Date
}

@Injectable()
class DashboardLayoutRepository {
  constructor(@InjectModel(DASHBOARD_LAYOUT_MODEL) private readonly model: Model<DashboardLayoutDocument>) {}

  async findBlocks(crmId: string): Promise<LayoutBlock[] | null> {
    const document = await this.model.findOne({ crmId: toObjectId(crmId) }).lean()
    return document ? document.blocks.map(({ id, kind }) => ({ id, kind })) : null
  }

  async save({ crmId, blocks, updatedBy, updatedAt }: SavedLayout) {
    await this.model.updateOne({ crmId: toObjectId(crmId) }, { $set: { blocks, updatedBy, updatedAt } }, { upsert: true })
  }

  async delete(crmId: string) {
    await this.model.deleteOne({ crmId: toObjectId(crmId) })
  }
}

export { DashboardLayoutRepository, type SavedLayout }
