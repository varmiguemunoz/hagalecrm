import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { MemberSince, Membership } from '@/modules/workspaces/domain/membership'
import type { MembershipRepository } from '@/modules/workspaces/ports/membership.repository'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { MEMBERSHIP_MODEL, type MembershipDocument } from '@/modules/workspaces/adapters/membership.schema'

@Injectable()
export class MongoMembershipRepository implements MembershipRepository {
  constructor(@InjectModel(MEMBERSHIP_MODEL) private readonly model: Model<MembershipDocument>) {}

  async listByUser(userId: string) {
    const documents = await this.model.find({ userId }).lean()
    return documents.map(toMembership)
  }

  async listByOrganization(organizationId: string) {
    if (!isObjectId(organizationId)) return []

    const documents = await this.model
      .find({ organizationId: toObjectId(organizationId) })
      .sort({ createdAt: 1 })
      .lean()
    return documents.map(toMemberSince)
  }

  async remove(userId: string, organizationId: string) {
    await this.model.deleteOne({ userId, organizationId: toObjectId(organizationId) })
  }

  async save({ userId, organizationId, role }: Membership) {
    await this.model.updateOne(
      { userId, organizationId: toObjectId(organizationId) },
      { $set: { role }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true },
    )
  }
}

function toMembership(document: MembershipDocument): Membership {
  return {
    userId: document.userId,
    organizationId: document.organizationId.toString(),
    role: document.role,
  }
}

function toMemberSince(document: MembershipDocument): MemberSince {
  return { ...toMembership(document), joinedAt: document.createdAt }
}
