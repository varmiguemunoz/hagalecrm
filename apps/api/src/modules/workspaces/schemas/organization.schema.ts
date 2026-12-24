import { Schema, type Types } from 'mongoose'
import type { CrmType, OrganizationStatus, OrganizationType } from '@/modules/workspaces/types/organization.types'

const ORGANIZATION_MODEL = 'Organization'

interface OrganizationDocument {
  _id: Types.ObjectId
  type: OrganizationType
  name: string
  status: OrganizationStatus
  parentAgencyId: Types.ObjectId | null
  crmType?: CrmType | null
  createdAt: Date
}

const OrganizationSchema = new Schema<OrganizationDocument>(
  {
    type: { type: String, enum: ['agency', 'crm'], required: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'inactive'], required: true },
    parentAgencyId: { type: Schema.Types.ObjectId, default: null },
    crmType: { type: String, enum: ['lead_generation', 'services', 'in_person_products', 'courses', 'generic'], default: null },
    createdAt: { type: Date, required: true },
  },
  { collection: 'organizations', versionKey: false },
)

OrganizationSchema.index({ parentAgencyId: 1, name: 1 })

export { ORGANIZATION_MODEL, OrganizationSchema, type OrganizationDocument }
