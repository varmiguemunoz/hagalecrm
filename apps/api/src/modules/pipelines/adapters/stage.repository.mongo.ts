import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { type Model, Types } from 'mongoose'
import type { NewStage, Stage, StageDraft } from '@/modules/pipelines/domain/stage'
import type { StageRepository } from '@/modules/pipelines/ports/stage.repository'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { STAGE_MODEL, type StageDocument } from '@/modules/pipelines/adapters/stage.schema'

@Injectable()
export class MongoStageRepository implements StageRepository {
  constructor(@InjectModel(STAGE_MODEL) private readonly model: Model<StageDocument>) {}

  async listByCrm(crmId: string) {
    if (!isObjectId(crmId)) return []

    const documents = await this.model
      .find({ crmId: toObjectId(crmId) })
      .sort({ order: 1 })
      .lean()
    return documents.map(toStage)
  }

  async createMany(stages: NewStage[]) {
    const documents = await this.model.insertMany(stages.map((stage) => ({ ...stage, crmId: toObjectId(stage.crmId) })))
    return documents.map((document) => toStage(document.toObject()))
  }

  async replaceAll(crmId: string, drafts: StageDraft[]) {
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
}

function toStage(document: StageDocument): Stage {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    order: document.order,
    category: document.category,
  }
}
