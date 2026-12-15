import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { AuditEntry, AuditLog } from '@/core/audit/audit-log'
import { toObjectId } from '@/core/database/object-id'
import { AUDIT_ENTRY_MODEL, type AuditEntryDocument } from '@/core/audit/audit-entry.schema'

@Injectable()
export class MongoAuditLog implements AuditLog {
  constructor(@InjectModel(AUDIT_ENTRY_MODEL) private readonly model: Model<AuditEntryDocument>) {}

  async record(entry: AuditEntry) {
    await this.model.create({ ...entry, organizationId: toObjectId(entry.organizationId), recordedAt: new Date() })
  }
}
