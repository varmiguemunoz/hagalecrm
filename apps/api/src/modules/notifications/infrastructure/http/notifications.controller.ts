import {
  type NotificationPage,
  type NotificationQuery,
  notificationQuerySchema,
  type Notification as NotificationResponse,
  type NotificationSettings as NotificationSettingsBody,
  notificationSettingsSchema,
  type UnreadCount,
  notificationPageSchema,
  unreadCountSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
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

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: MyNotifications) {}

  @ApiContract({ summary: 'List my notifications', response: notificationPageSchema })
  @Get()
  async list(
    @CurrentUserId() userId: string,
    @Query({ schema: notificationQuerySchema }) query: NotificationQuery,
  ): Promise<NotificationPage> {
    const { items, nextCursor } = await this.notifications.list(userId, query)
    return { items: items.map(toResponse), nextCursor }
  }

  @ApiContract({ summary: 'Count my unread notifications', response: unreadCountSchema })
  @Get('unread-count')
  async unreadCount(@CurrentUserId() userId: string): Promise<UnreadCount> {
    return { count: await this.notifications.unreadCount(userId) }
  }

  @ApiContract({ summary: 'Mark all my notifications as read' })
  @Post('read-all')
  @HttpCode(204)
  async readAll(@CurrentUserId() userId: string) {
    await this.notifications.markAllRead(userId)
  }

  @ApiContract({ summary: 'Mark a notification as read' })
  @Post(':notificationId/read')
  @HttpCode(204)
  async read(@CurrentUserId() userId: string, @Param('notificationId') notificationId: string) {
    await this.notifications.markRead(userId, notificationId)
  }
}

@CrmRoute()
@RequirePermission('crm:settings:manage')
@ApiTags('Notifications')
@Controller('crms/:crmId/notification-settings')
export class NotificationSettingsController {
  constructor(private readonly settings: ManageNotificationSettings) {}

  @ApiContract({ summary: 'Get who receives the notices of a CRM', response: notificationSettingsSchema })
  @Get()
  async get(@CurrentCrmAccess() access: CrmRequestAccess): Promise<NotificationSettingsBody> {
    const { newLeadRecipients, weeklyReportRecipients } = await this.settings.get(access.organization.id)
    return { newLeadRecipients, weeklyReportRecipients }
  }

  @ApiContract({ summary: 'Save who receives the notices of a CRM', response: notificationSettingsSchema })
  @Put()
  async save(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: notificationSettingsSchema }) body: NotificationSettingsBody,
  ): Promise<NotificationSettingsBody> {
    const { newLeadRecipients, weeklyReportRecipients } = await this.settings.save({ crmId: access.organization.id, ...body })
    return { newLeadRecipients, weeklyReportRecipients }
  }
}
