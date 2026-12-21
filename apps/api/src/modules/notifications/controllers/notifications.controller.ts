import {
  type NotificationPage,
  type NotificationQuery,
  notificationQuerySchema,
  type UnreadCount,
  notificationPageSchema,
  unreadCountSchema,
} from '@hagalecrm/shared'
import { Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toNotificationResponse } from '@/modules/notifications/responses/notification.response'
import { NotificationsService } from '@/modules/notifications/services/notifications.service'

@ApiTags('Notifications')
@Controller('notifications')
class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @ApiContract({ summary: 'List my notifications', response: notificationPageSchema })
  @Get()
  async list(
    @CurrentUserId() userId: string,
    @Query({ schema: notificationQuerySchema }) query: NotificationQuery,
  ): Promise<NotificationPage> {
    const { items, nextCursor } = await this.notifications.list(userId, query)
    return { items: items.map(toNotificationResponse), nextCursor }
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

export { NotificationsController }
