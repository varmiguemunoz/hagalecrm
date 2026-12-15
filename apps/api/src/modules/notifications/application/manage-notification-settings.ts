import { Inject, Injectable } from '@nestjs/common'
import type { NotificationSettings } from '@/modules/notifications/domain/notification'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import {
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationSettingsRepository,
} from '@/modules/notifications/ports/notification-settings.repository'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'

@Injectable()
export class ManageNotificationSettings {
  constructor(
    @Inject(NOTIFICATION_SETTINGS_REPOSITORY) private readonly settings: NotificationSettingsRepository,
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  get(crmId: string) {
    return this.settings.get(crmId)
  }

  async save(settings: NotificationSettings) {
    return this.unitOfWork.run(async () => {
      const members = new Set(await this.directory.crmMemberIds(settings.crmId))
      const chosen = [...(settings.newLeadRecipients ?? []), ...(settings.weeklyReportRecipients ?? [])]
      if (chosen.some((userId) => !members.has(userId))) {
        throw new DomainError('INVALID', 'Recipients must be users of this CRM', { reason: 'unknown_assignee' })
      }
      return this.settings.save(settings)
    })
  }
}
