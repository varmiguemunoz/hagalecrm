import { Schema, type Types } from 'mongoose'
import type { WorkspaceKind } from '@/modules/workspaces/types/workspace-ref.types'

const LAST_CONTEXT_MODEL = 'LastContext'

interface LastContextDocument {
  _id: string
  kind: WorkspaceKind
  workspaceId: Types.ObjectId
  updatedAt: Date
}

const LastContextSchema = new Schema<LastContextDocument>(
  {
    _id: { type: String, required: true },
    kind: { type: String, enum: ['agency', 'crm'], required: true },
    workspaceId: { type: Schema.Types.ObjectId, required: true },
    updatedAt: { type: Date, required: true },
  },
  { collection: 'last_contexts', versionKey: false },
)

export { LAST_CONTEXT_MODEL, LastContextSchema, type LastContextDocument }
