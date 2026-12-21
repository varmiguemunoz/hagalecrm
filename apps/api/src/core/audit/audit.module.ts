import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AUDIT_ENTRY_MODEL, AuditEntrySchema } from '@/core/audit/audit-entry.schema'
import { AuditLog } from '@/core/audit/audit-log'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: AUDIT_ENTRY_MODEL, schema: AuditEntrySchema }])],
  providers: [AuditLog],
  exports: [AuditLog],
})
class AuditModule {}

export { AuditModule }
