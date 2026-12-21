import { Schema, type Types } from 'mongoose'
import type { Role } from '@/modules/workspaces'
import type { InvitationLanguage, StoredInvitationStatus } from '@/modules/team/types/invitation.types'

const INVITATION_MODEL = 'Invitation'

interface InvitationDocument {
  _id: Types.ObjectId
  organizationId: Types.ObjectId
  email: string
  role: Role
  status: StoredInvitationStatus
  tokenHash: string
  invitedBy: string
  language: InvitationLanguage
  expiresAt: Date
  createdAt: Date
  acceptedBy: string | null
}

const InvitationSchema = new Schema<InvitationDocument>(
  {
    organizationId: { type: Schema.Types.ObjectId, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['owner', 'agency_admin', 'admin', 'seller'], required: true },
    status: { type: String, enum: ['pending', 'accepted', 'revoked'], required: true },
    tokenHash: { type: String, required: true },
    invitedBy: { type: String, required: true },
    language: { type: String, enum: ['es', 'en'], required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, required: true },
    acceptedBy: { type: String, default: null },
  },
  { collection: 'invitations', versionKey: false },
)

InvitationSchema.index({ tokenHash: 1 }, { unique: true })
InvitationSchema.index({ organizationId: 1, status: 1 })

export { INVITATION_MODEL, InvitationSchema, type InvitationDocument }
