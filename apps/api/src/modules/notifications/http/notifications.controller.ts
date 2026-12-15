import {
  type NotificationPage,
  type NotificationQuery,
  notificationQuerySchema,
  type Notification as NotificationResponse,
  type UnreadCount,
  notificationPageSchema,
  unreadCountSchema,
} from '@hagalecrm/shared'
import { Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import type { Notification } from '@/modules/notifications/domain/notification'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { MyNotifications } from '@/modules/notifications/application/my-notifications'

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
