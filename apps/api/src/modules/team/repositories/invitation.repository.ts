import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { toInvitation } from '@/modules/team/mappers/invitation.mapper'
import { INVITATION_MODEL, type InvitationDocument } from '@/modules/team/schemas/invitation.schema'
import type { Invitation, NewInvitation } from '@/modules/team/types/invitation.types'

@Injectable()
class InvitationRepository {
  constructor(@InjectModel(INVITATION_MODEL) private readonly model: Model<InvitationDocument>) {}

  async create(invitation: NewInvitation): Promise<Invitation> {
    const document = await this.model.create({
      ...invitation,
      organizationId: toObjectId(invitation.organizationId),
      status: 'pending',
      createdAt: new Date(),
      acceptedBy: null,
    })
    return toInvitation(document.toObject())
  }

  async findById(id: string): Promise<Invitation | null> {
    if (!isObjectId(id)) return null

    const document = await this.model.findById(id).lean()
    return document ? toInvitation(document) : null
  }

  async findByTokenHash(tokenHash: string): Promise<Invitation | null> {
    const document = await this.model.findOne({ tokenHash }).lean()
    return document ? toInvitation(document) : null
  }

  async listPending(organizationId: string): Promise<Invitation[]> {
    if (!isObjectId(organizationId)) return []

    const documents = await this.model
      .find({ organizationId: toObjectId(organizationId), status: 'pending' })
      .sort({ createdAt: -1 })
      .lean()
    return documents.map(toInvitation)
  }

  async markAccepted(id: string, userId: string): Promise<void> {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: { status: 'accepted', acceptedBy: userId } })
  }

  async revoke(id: string): Promise<void> {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: { status: 'revoked' } })
  }

  async deleteAllOfOrganization(organizationId: string): Promise<void> {
    await this.model.deleteMany({ organizationId: toObjectId(organizationId) })
  }
}

export { InvitationRepository }
