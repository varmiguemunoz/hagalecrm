import type { AuditEntry, AuditLog } from '@/core/audit/audit-log'

export class InMemoryAuditLog implements AuditLog {
  readonly entries: AuditEntry[] = []

  async record(entry: AuditEntry) {
    this.entries.push(entry)
  }
}
