import {
  type NotificationPage,
  type NotificationQuery,
  notificationQuerySchema,
  type Notification as NotificationResponse,
  type NotificationSettings as NotificationSettingsBody,
  notificationSettingsSchema,
  type UnreadCount,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common'
import { ManageNotificationSettings, MyNotifications } from '@/modules/notifications/application/notification-queries'
import type { Notification } from '@/modules/notifications/domain/notification'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

function toResponse(notification: Notification): NotificationResponse {
  return {
    id: notification.id,
    crmId: notification.crmId,
    type: notification.type,
    params: notification.params,
    link: notification.link,
    readAt: notification.readAt?.toISOString() ?? null,
    createdAt: notification.createdAt.toISOString(),
  }
}

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: MyNotifications) {}

  @Get()
  async list(
    @CurrentUserId() userId: string,
    @Query({ schema: notificationQuerySchema }) query: NotificationQuery,
  ): Promise<NotificationPage> {
    const { items, nextCursor } = await this.notifications.list(userId, query)
    return { items: items.map(toResponse), nextCursor }
  }

  @Get('unread-count')
  async unreadCount(@CurrentUserId() userId: string): Promise<UnreadCount> {
    return { count: await this.notifications.unreadCount(userId) }
  }

  @Post('read-all')
  @HttpCode(204)
  async readAll(@CurrentUserId() userId: string) {
    await this.notifications.markAllRead(userId)
  }

  @Post(':notificationId/read')
  @HttpCode(204)
  async read(@CurrentUserId() userId: string, @Param('notificationId') notificationId: string) {
    await this.notifications.markRead(userId, notificationId)
  }
}

@CrmRoute()
@RequirePermission('crm:settings:manage')
@Controller('crms/:crmId/notification-settings')
export class NotificationSettingsController {
  constructor(private readonly settings: ManageNotificationSettings) {}

  @Get()
  async get(@CurrentCrmAccess() access: CrmRequestAccess): Promise<NotificationSettingsBody> {
    const { newLeadRecipients, weeklyReportRecipients } = await this.settings.get(access.organization.id)
    return { newLeadRecipients, weeklyReportRecipients }
  }

  @Put()
  async save(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: notificationSettingsSchema }) body: NotificationSettingsBody,
  ): Promise<NotificationSettingsBody> {
    const { newLeadRecipients, weeklyReportRecipients } = await this.settings.save({ crmId: access.organization.id, ...body })
    return { newLeadRecipients, weeklyReportRecipients }
  }
}
