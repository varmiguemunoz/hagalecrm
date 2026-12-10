export const AUDIT_LOG = Symbol('AuditLog')

export interface AuditEntry {
  organizationId: string
  actorId: string
  action: string
  entityType: string
  entityId: string
  changes: Record<string, unknown> | null
}

export interface AuditLog {
  record(entry: AuditEntry): Promise<void>
}
