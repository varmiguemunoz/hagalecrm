import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { unknownRecipients } from '@/modules/notifications/errors/notification.errors'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { NotificationSettings } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationSettingsService {
  constructor(
    private readonly settings: NotificationSettingsRepository,
    private readonly directory: NotificationDirectoryService,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  get(crmId: string) {
    return this.settings.get(crmId)
  }

  async save(settings: NotificationSettings) {
    return this.unitOfWork.run(async () => {
      const members = new Set(await this.directory.crmMemberIds(settings.crmId))
      const chosen = [...(settings.newLeadRecipients ?? []), ...(settings.weeklyReportRecipients ?? [])]
      if (chosen.some((userId) => !members.has(userId))) throw unknownRecipients()
      return this.settings.save(settings)
    })
  }
}

export { NotificationSettingsService }
