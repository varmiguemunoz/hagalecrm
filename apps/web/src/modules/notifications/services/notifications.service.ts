import { type NotificationSettings, notificationPageSchema, notificationSettingsSchema, unreadCountSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

const PAGE_SIZE = 15

export const notificationsService = {
  list: async (cursor: string | null) => {
    const response = await http.get('/notifications', { params: { limit: PAGE_SIZE, cursor: cursor ?? undefined } })
    return notificationPageSchema.parse(response.data)
  },

  unreadCount: async () => {
    const response = await http.get('/notifications/unread-count')
    return unreadCountSchema.parse(response.data).count
  },

  markRead: async (notificationId: string) => {
    await http.post(`/notifications/${notificationId}/read`)
  },

  markAllRead: async () => {
    await http.post('/notifications/read-all')
  },

  settings: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}/notification-settings`)
    return notificationSettingsSchema.parse(response.data)
  },

  saveSettings: async (crmId: string, settings: NotificationSettings) => {
    const response = await http.put(`/crms/${crmId}/notification-settings`, settings)
    return notificationSettingsSchema.parse(response.data)
  },
}
