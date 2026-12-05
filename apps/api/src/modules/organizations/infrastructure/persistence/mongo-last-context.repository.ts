import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { LastContextRepository } from '@/modules/organizations/domain/last-context.repository'
import type { WorkspaceRef } from '@/modules/organizations/domain/workspace-ref'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { LAST_CONTEXT_MODEL, type LastContextDocument } from './last-context.schema'

@Injectable()
export class MongoLastContextRepository implements LastContextRepository {
  constructor(@InjectModel(LAST_CONTEXT_MODEL) private readonly model: Model<LastContextDocument>) {}

  async find(userId: string) {
    const document = await this.model.findById(userId).lean()
    if (!document) return null

    return { kind: document.kind, id: document.workspaceId.toString() }
  }

  async save(userId: string, workspace: WorkspaceRef) {
    await this.model.updateOne(
      { _id: userId },
      { $set: { kind: workspace.kind, workspaceId: toObjectId(workspace.id), updatedAt: new Date() } },
      { upsert: true },
    )
  }
}
