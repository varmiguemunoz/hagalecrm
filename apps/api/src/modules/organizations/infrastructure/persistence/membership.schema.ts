import { Schema, type Types } from 'mongoose'
import type { Role } from '@/modules/organizations/domain/membership'

export const MEMBERSHIP_MODEL = 'Membership'

export interface MembershipDocument {
  _id: Types.ObjectId
  userId: string
  organizationId: Types.ObjectId
  role: Role
  createdAt: Date
}

export const MembershipSchema = new Schema<MembershipDocument>(
  {
    userId: { type: String, required: true },
    organizationId: { type: Schema.Types.ObjectId, required: true },
    role: { type: String, enum: ['owner', 'agency_admin', 'admin', 'seller'], required: true },
    createdAt: { type: Date, required: true },
  },
  { collection: 'memberships', versionKey: false },
)

MembershipSchema.index({ userId: 1, organizationId: 1 }, { unique: true })
MembershipSchema.index({ organizationId: 1 })
