import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AUDIT_LOG } from '@/core/audit/audit-log'
import { AUDIT_ENTRY_MODEL, AuditEntrySchema } from '@/core/audit/audit-entry.schema'
import { MongoAuditLog } from '@/core/audit/audit-log.mongo'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: AUDIT_ENTRY_MODEL, schema: AuditEntrySchema }])],
  providers: [{ provide: AUDIT_LOG, useClass: MongoAuditLog }],
  exports: [AUDIT_LOG],
})
export class AuditModule {}
