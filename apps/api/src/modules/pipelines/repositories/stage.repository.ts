import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { type Model, Types } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { toStage } from '@/modules/pipelines/mappers/stage.mapper'
import { STAGE_MODEL, type StageDocument } from '@/modules/pipelines/schemas/stage.schema'
import type { NewStage, Stage, StageDraft } from '@/modules/pipelines/types/stage.types'

@Injectable()
class StageRepository {
  constructor(@InjectModel(STAGE_MODEL) private readonly model: Model<StageDocument>) {}

  async listByCrm(crmId: string): Promise<Stage[]> {
    if (!isObjectId(crmId)) return []

    const documents = await this.model
      .find({ crmId: toObjectId(crmId) })
      .sort({ order: 1 })
      .lean()
    return documents.map(toStage)
  }

  async createMany(stages: NewStage[]): Promise<Stage[]> {
    const documents = await this.model.insertMany(stages.map((stage) => ({ ...stage, crmId: toObjectId(stage.crmId) })))
    return documents.map((document) => toStage(document.toObject()))
  }

  async replaceAll(crmId: string, drafts: StageDraft[]): Promise<Stage[]> {
    const crmObjectId = toObjectId(crmId)
    const withIds = drafts.map((draft) => ({ ...draft, objectId: draft.id ? toObjectId(draft.id) : new Types.ObjectId() }))
    const keptIds = withIds.map((draft) => draft.objectId)

    await this.model.bulkWrite([
      { deleteMany: { filter: { crmId: crmObjectId, _id: { $nin: keptIds } } } },
      ...withIds.map((draft, index) => ({
        updateOne: {
          filter: { crmId: crmObjectId, _id: draft.objectId },
          update: { $set: { name: draft.name, category: draft.category, order: index + 1 } },
          upsert: true,
        },
      })),
    ])
    return this.listByCrm(crmId)
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { StageRepository }
