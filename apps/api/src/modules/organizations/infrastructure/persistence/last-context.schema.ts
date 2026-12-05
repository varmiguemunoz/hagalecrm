import { Schema, type Types } from 'mongoose'
import type { WorkspaceKind } from '@/modules/organizations/domain/workspace-ref'

export const LAST_CONTEXT_MODEL = 'LastContext'

export interface LastContextDocument {
  _id: string
  kind: WorkspaceKind
  workspaceId: Types.ObjectId
  updatedAt: Date
}

export const LastContextSchema = new Schema<LastContextDocument>(
  {
    _id: { type: String, required: true },
    kind: { type: String, enum: ['agency', 'crm'], required: true },
    workspaceId: { type: Schema.Types.ObjectId, required: true },
    updatedAt: { type: Date, required: true },
  },
  { collection: 'last_contexts', versionKey: false },
)
