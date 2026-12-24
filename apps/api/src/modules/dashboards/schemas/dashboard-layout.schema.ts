import { Schema, type Types } from 'mongoose'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'
import type { LayoutBlock } from '@/modules/dashboards/types/dashboard-layout.types'

const DASHBOARD_LAYOUT_MODEL = 'DashboardLayout'

interface DashboardLayoutDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  blocks: LayoutBlock[]
  updatedBy: string
  updatedAt: Date
}

const LayoutBlockSchema = new Schema<LayoutBlock>(
  { id: { type: String, required: true }, kind: { type: String, required: true } },
  { _id: false },
)

const DashboardLayoutSchema = new Schema<DashboardLayoutDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    blocks: { type: [LayoutBlockSchema], required: true },
    updatedBy: { type: String, required: true },
    updatedAt: { type: Date, required: true },
  },
  { collection: 'dashboard_layouts', versionKey: false },
)

DashboardLayoutSchema.index({ crmId: 1 }, { unique: true })
DashboardLayoutSchema.plugin(crmScopedPlugin)

export { DASHBOARD_LAYOUT_MODEL, DashboardLayoutSchema, type DashboardLayoutDocument }
