import { Inject, Injectable } from '@nestjs/common'
import { INTAKE_KEYS, type IntakeKeys } from '@/modules/intake/ports/intake-keys'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import { INTEGRATION_REPOSITORY, type IntegrationRepository } from '@/modules/intake/ports/integration.repository'

@Injectable()
export class RotateIntakeKey {
  constructor(
    @Inject(INTEGRATION_REPOSITORY) private readonly integrations: IntegrationRepository,
    @Inject(INTAKE_KEYS) private readonly keys: IntakeKeys,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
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
    })
  }
}
