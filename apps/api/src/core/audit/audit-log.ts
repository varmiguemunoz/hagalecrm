import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { AUDIT_ENTRY_MODEL, type AuditEntryDocument } from '@/core/audit/audit-entry.schema'
import { toObjectId } from '@/core/database/object-id'

type AuditEntry = Omit<AuditEntryDocument, '_id' | 'organizationId' | 'recordedAt'> & { organizationId: string }

@Injectable()
class AuditLog {
  constructor(@InjectModel(AUDIT_ENTRY_MODEL) private readonly model: Model<AuditEntryDocument>) {}

  async record(entry: AuditEntry): Promise<void> {
    await this.model.create({ ...entry, organizationId: toObjectId(entry.organizationId), recordedAt: new Date() })
  }
}

export { type AuditEntry, AuditLog }
