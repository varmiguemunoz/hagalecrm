import { Schema, type Types } from 'mongoose'
import type { OrganizationStatus, OrganizationType } from '@/modules/organizations/domain/organization'

export const ORGANIZATION_MODEL = 'Organization'

export interface OrganizationDocument {
  _id: Types.ObjectId
  type: OrganizationType
  name: string
  status: OrganizationStatus
  parentAgencyId: Types.ObjectId | null
  createdAt: Date
}

export const OrganizationSchema = new Schema<OrganizationDocument>(
  {
    type: { type: String, enum: ['agency', 'crm'], required: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'inactive'], required: true },
    parentAgencyId: { type: Schema.Types.ObjectId, default: null },
    createdAt: { type: Date, required: true },
  },
  { collection: 'organizations', versionKey: false },
)

OrganizationSchema.index({ parentAgencyId: 1, name: 1 })
