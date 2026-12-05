import type { IntakeEventFilter, IntakeEventRepository } from '@/modules/intake/domain/intake-event'
import type { IntakeKeys } from '@/modules/intake/domain/intake-keys'
import type { IntegrationRepository } from '@/modules/intake/domain/integration'
import type { AuditLog } from '@/shared/domain/audit-log'

export class RotateIntakeKey {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly keys: IntakeKeys,
    private readonly auditLog: AuditLog,
  ) {}

  async execute(crmId: string, actorId: string) {
    const { key, keyHash, keyPrefix } = this.keys.create()
    await this.integrations.saveKey(crmId, { keyHash, keyPrefix, rotatedAt: new Date() })
    await this.auditLog.record({
      organizationId: crmId,
      actorId,
      action: 'intake.key_rotated',
      entityType: 'integration',
      entityId: crmId,
      changes: { keyPrefix },
    })
    return { key, keyPrefix }
  }
}

export class GetWebhookIntegration {
  constructor(private readonly integrations: IntegrationRepository) {}

  async execute(crmId: string) {
    return this.integrations.findByCrm(crmId)
  }
}

export class ListIntakeEvents {
  constructor(private readonly events: IntakeEventRepository) {}

  async execute(crmId: string, filter: IntakeEventFilter) {
    return this.events.list(crmId, filter)
  }
}
