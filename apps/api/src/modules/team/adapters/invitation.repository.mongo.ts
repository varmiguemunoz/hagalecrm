import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { Invitation, NewInvitation } from '@/modules/team/domain/invitation'
import type { InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { INVITATION_MODEL, type InvitationDocument } from '@/modules/team/adapters/invitation.schema'

@Injectable()
export class MongoInvitationRepository implements InvitationRepository {
  constructor(@InjectModel(INVITATION_MODEL) private readonly model: Model<InvitationDocument>) {}

  async create(invitation: NewInvitation) {
    const document = await this.model.create({
      ...invitation,
      organizationId: toObjectId(invitation.organizationId),
      status: 'pending',
      createdAt: new Date(),
      acceptedBy: null,
    })
    return toInvitation(document.toObject())
  }

  async findById(id: string) {
    if (!isObjectId(id)) return null

    const document = await this.model.findById(id).lean()
    return document ? toInvitation(document) : null
  }

  async findByTokenHash(tokenHash: string) {
    const document = await this.model.findOne({ tokenHash }).lean()
    return document ? toInvitation(document) : null
  }

  async listPending(organizationId: string) {
    if (!isObjectId(organizationId)) return []

    const documents = await this.model
      .find({ organizationId: toObjectId(organizationId), status: 'pending' })
      .sort({ createdAt: -1 })
      .lean()
    return documents.map(toInvitation)
  }

  async markAccepted(id: string, userId: string) {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: { status: 'accepted', acceptedBy: userId } })
  }

  async revoke(id: string) {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: { status: 'revoked' } })
  }
}

function toInvitation(document: InvitationDocument): Invitation {
  return {
    id: document._id.toString(),
    organizationId: document.organizationId.toString(),
    email: document.email,
    role: document.role,
    status: document.status,
    tokenHash: document.tokenHash,
    invitedBy: document.invitedBy,
    language: document.language,
    expiresAt: document.expiresAt,
    createdAt: document.createdAt,
    acceptedBy: document.acceptedBy,
  }
}
