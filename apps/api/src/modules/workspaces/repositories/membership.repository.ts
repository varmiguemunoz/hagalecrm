import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { toMemberSince, toMembership } from '@/modules/workspaces/mappers/membership.mapper'
import { MEMBERSHIP_MODEL, type MembershipDocument } from '@/modules/workspaces/schemas/membership.schema'
import type { Membership } from '@/modules/workspaces/types/membership.types'

@Injectable()
class MembershipRepository {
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

  async removeAllOf(organizationId: string) {
    await this.model.deleteMany({ organizationId: toObjectId(organizationId) })
  }
}

export { MembershipRepository }
