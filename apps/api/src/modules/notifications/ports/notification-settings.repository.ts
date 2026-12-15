import type { NotificationSettings } from '@/modules/notifications/domain/notification'

export const NOTIFICATION_SETTINGS_REPOSITORY = Symbol('NotificationSettingsRepository')

export interface NotificationSettingsRepository {
  get(crmId: string): Promise<NotificationSettings>
  save(settings: NotificationSettings): Promise<NotificationSettings>
}
