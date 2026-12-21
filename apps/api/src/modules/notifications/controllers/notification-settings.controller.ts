import { type NotificationSettings as NotificationSettingsBody, notificationSettingsSchema } from '@hagalecrm/shared'
import { Body, Controller, Get, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { NotificationSettingsService } from '@/modules/notifications/services/notification-settings.service'

@CrmRoute()
@RequirePermission('crm:settings:manage')
@ApiTags('Notifications')
@Controller('crms/:crmId/notification-settings')
class NotificationSettingsController {
  constructor(private readonly settings: NotificationSettingsService) {}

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

export { NotificationSettingsController }
