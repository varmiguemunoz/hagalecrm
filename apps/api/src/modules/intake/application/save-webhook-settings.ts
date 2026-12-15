import { Inject, Injectable } from '@nestjs/common'
import type { WebhookSettings } from '@/modules/intake/domain/integration'
import { LEAD_INTAKE, type LeadIntake } from '@/modules/intake/ports/lead-intake'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import { INTEGRATION_REPOSITORY, type IntegrationRepository } from '@/modules/intake/ports/integration.repository'

@Injectable()
export class SaveWebhookSettings {
  constructor(
    @Inject(INTEGRATION_REPOSITORY) private readonly integrations: IntegrationRepository,
    @Inject(LEAD_INTAKE) private readonly leads: LeadIntake,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, actorId: string, settings: WebhookSettings) {
    return this.unitOfWork.run(async () => {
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
    })
  }

  private async assertOwnerBelongs(crmId: string, ownerId: string | null) {
    if (!ownerId) return
    const members = await this.leads.members(crmId)
    if (!members.some((member) => member.userId === ownerId)) {
      throw new DomainError('INVALID', 'The owner is not part of this CRM', { reason: 'unknown_owner' })
    }
  }
}
