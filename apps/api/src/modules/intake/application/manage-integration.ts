import type { IntakeEventFilter, IntakeEventRepository } from '@/modules/intake/domain/intake-event'
import type { IntakeKeys } from '@/modules/intake/domain/intake-keys'
import type { IntegrationRepository, WebhookSettings } from '@/modules/intake/domain/integration'
import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { AuditLog } from '@/shared/domain/audit-log'
import { DomainError } from '@/shared/domain/domain-error'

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

export class SaveWebhookSettings {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly leads: LeadIntake,
    private readonly auditLog: AuditLog,
  ) {}

  async execute(crmId: string, actorId: string, settings: WebhookSettings) {
    await this.assertOwnerBelongs(crmId, settings.defaultOwnerId)
    const integration = await this.integrations.saveSettings(crmId, settings)
    if (!integration) throw new DomainError('CONFLICT', 'Create the webhook key first', { reason: 'webhook_not_configured' })

    await this.auditLog.record({
      organizationId: crmId,
      actorId,
      action: 'intake.settings_saved',
      entityType: 'integration',
      entityId: crmId,
      changes: { ...settings },
    })
    return integration
  }

  private async assertOwnerBelongs(crmId: string, ownerId: string | null) {
    if (!ownerId) return
    const members = await this.leads.members(crmId)
    if (!members.some((member) => member.userId === ownerId)) {
      throw new DomainError('INVALID', 'The owner is not part of this CRM', { reason: 'unknown_owner' })
    }
  }
}
