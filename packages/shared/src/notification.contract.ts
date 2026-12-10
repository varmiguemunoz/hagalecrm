import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { cursorPageSchema, cursorQuerySchema, objectIdSchema } from './pagination.contract.js'

export const notificationTypeSchema = z.enum(['new_lead', 'lead_assigned', 'task_assigned', 'task_due'])

export const notificationSchema = z.object({
  id: objectIdSchema,
  crmId: objectIdSchema,
  type: notificationTypeSchema,
  params: z.record(z.string(), z.string()),
  link: z.string(),
  readAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
})

export const notificationQuerySchema = cursorQuerySchema

export const notificationPageSchema = cursorPageSchema(notificationSchema)

export const unreadCountSchema = z.object({ count: z.number().int().min(0) })

const MAX_RECIPIENTS = 50

export const notificationSettingsSchema = z.object({
  newLeadRecipients: z.array(z.string().min(1)).max(MAX_RECIPIENTS).nullable(),
  weeklyReportRecipients: z.array(z.string().min(1)).max(MAX_RECIPIENTS).nullable(),
})

export type NotificationType = z.infer<typeof notificationTypeSchema>
export type Notification = z.infer<typeof notificationSchema>
export type NotificationQuery = z.infer<typeof notificationQuerySchema>
export type NotificationPage = z.infer<typeof notificationPageSchema>
export type UnreadCount = z.infer<typeof unreadCountSchema>
export type NotificationSettings = z.infer<typeof notificationSettingsSchema>
