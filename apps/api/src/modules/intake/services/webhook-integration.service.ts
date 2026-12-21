import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { ownerNotInCrm, webhookNotConfigured } from '@/modules/intake/errors/intake.errors'
import { createIntakeKey } from '@/modules/intake/helpers/intake-key.helper'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import type { WebhookSettings } from '@/modules/intake/types/integration.types'

@Injectable()
class WebhookIntegrationService {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly leads: IntakeLeadsService,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async get(crmId: string) {
    return this.integrations.findByCrm(crmId)
  }

  async rotateKey(crmId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const { key, keyHash, keyPrefix } = createIntakeKey()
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
    })
  }

  async saveSettings(crmId: string, actorId: string, settings: WebhookSettings) {
    return this.unitOfWork.run(async () => {
      await this.assertOwnerBelongs(crmId, settings.defaultOwnerId)
      const integration = await this.integrations.saveSettings(crmId, settings)
      if (!integration) throw webhookNotConfigured()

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
    if (!members.some((member) => member.userId === ownerId)) throw ownerNotInCrm()
  }
}

export { WebhookIntegrationService }
