import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AUDIT_LOG } from '@/shared/domain/audit-log'
import { AUDIT_ENTRY_MODEL, AuditEntrySchema } from './audit-entry.schema'
import { MongoAuditLog } from './mongo-audit-log'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: AUDIT_ENTRY_MODEL, schema: AuditEntrySchema }])],
  providers: [{ provide: AUDIT_LOG, useClass: MongoAuditLog }],
  exports: [AUDIT_LOG],
})
export class AuditModule {}
