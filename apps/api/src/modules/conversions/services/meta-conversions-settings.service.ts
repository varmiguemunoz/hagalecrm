import { Inject, Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { metaNotAvailable } from '@/modules/conversions/errors/meta-conversions.errors'
import { encryptSecret, SECRETS_KEY } from '@/modules/conversions/helpers/secret-cipher.helper'
import { MetaConversionsSettingsRepository } from '@/modules/conversions/repositories/meta-conversions-settings.repository'

const TOKEN_HINT_LENGTH = 4

interface SaveConnection {
  pixelId: string
  accessToken: string
  testEventCode: string | null
}

@Injectable()
class MetaConversionsSettingsService {
  constructor(
    private readonly settings: MetaConversionsSettingsRepository,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
    @Inject(SECRETS_KEY) private readonly secretsKey: string | null,
  ) {}

  async status(crmId: string) {
    return { isAvailable: this.secretsKey !== null, settings: await this.settings.findByCrm(crmId) }
  }

  async save(crmId: string, actorId: string, { pixelId, accessToken, testEventCode }: SaveConnection) {
    const secretsKey = this.secretsKey
    if (!secretsKey) throw metaNotAvailable()

    return this.unitOfWork.run(async () => {
      const settings = await this.settings.save(crmId, {
        pixelId,
        testEventCode,
        encryptedToken: encryptSecret(accessToken, secretsKey),
        tokenHint: accessToken.slice(-TOKEN_HINT_LENGTH),
      })
      await this.audit(crmId, actorId, 'meta_conversions.saved', { pixelId, testEventCode })
      return { isAvailable: true, settings }
    })
  }

  disconnect(crmId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      await this.settings.deleteAllOfCrm(crmId)
      await this.audit(crmId, actorId, 'meta_conversions.removed', null)
      return { isAvailable: this.secretsKey !== null, settings: null }
    })
  }

  private async audit(crmId: string, actorId: string, action: string, changes: Record<string, unknown> | null) {
    await this.auditLog.record({
      organizationId: crmId,
      actorId,
      action,
      entityType: 'meta_conversions',
      entityId: crmId,
      changes,
    })
  }
}

export { MetaConversionsSettingsService }
