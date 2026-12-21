import { type AuditEntry, AuditLog } from '@/core/audit/audit-log'

export class InMemoryAuditLog extends AuditLog {
  readonly entries: AuditEntry[] = []

  constructor() {
    super(null as never)
  }

  override async record(entry: AuditEntry) {
    this.entries.push(entry)
  }
}
