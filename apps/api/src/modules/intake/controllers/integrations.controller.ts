import {
  type ImportLeads,
  type ImportReport,
  importLeadsSchema,
  importReportSchema,
  type IntakeEventPage,
  type IntakeEventQuery,
  intakeEventQuerySchema,
  type WebhookIntegration,
  type WebhookKey,
  type WebhookSettings,
  webhookSettingsSchema,
  intakeEventPageSchema,
  webhookIntegrationSchema,
  webhookKeySchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Post, Put, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toEventResponse } from '@/modules/intake/responses/intake-event.response'
import { toWebhookResponse } from '@/modules/intake/responses/webhook-integration.response'
import { IntakeEventsService } from '@/modules/intake/services/intake-events.service'
import { LeadImportService } from '@/modules/intake/services/lead-import.service'
import { WebhookIntegrationService } from '@/modules/intake/services/webhook-integration.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'

@CrmRoute()
@ApiTags('Lead capture')
@Controller('crms/:crmId')
class IntegrationsController {
  constructor(
    private readonly webhookIntegration: WebhookIntegrationService,
    private readonly intakeEvents: IntakeEventsService,
    private readonly leadImport: LeadImportService,
  ) {}

  @ApiContract({ summary: 'Get the webhook of a CRM', response: webhookIntegrationSchema })
  @Get('integrations/webhook')
  @RequirePermission('crm:settings:manage')
  async webhook(@CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookIntegration> {
    return toWebhookResponse(await this.webhookIntegration.get(access.organization.id))
  }

  @ApiContract({ summary: 'Save the webhook settings', response: webhookIntegrationSchema })
  @Put('integrations/webhook/settings')
  @RequirePermission('crm:settings:manage')
  async saveSettings(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: webhookSettingsSchema }) body: WebhookSettings,
  ): Promise<WebhookIntegration> {
    return toWebhookResponse(await this.webhookIntegration.saveSettings(access.organization.id, actorId, body))
  }

  @ApiContract({
    summary: 'Create a new webhook key',
    description: 'The previous key stops working right away.',
    response: webhookKeySchema,
  })
  @Post('integrations/webhook/key')
  @RequirePermission('crm:settings:manage')
  async rotateKey(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookKey> {
    return this.webhookIntegration.rotateKey(access.organization.id, actorId)
  }

  @ApiContract({ summary: 'List the latest webhook deliveries', response: intakeEventPageSchema })
  @Get('intake-events')
  @RequirePermission('crm:settings:manage')
  async events(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: intakeEventQuerySchema }) query: IntakeEventQuery,
  ): Promise<IntakeEventPage> {
    const { items, total } = await this.intakeEvents.list(access.organization.id, query)
    return { items: items.map(toEventResponse), page: query.page, pageSize: query.pageSize, total }
  }
  @ApiContract({
    summary: 'Import leads from CSV rows',
    description: 'Each row is saved on its own and gets its own result.',
    response: importReportSchema,
  })
  @Post('leads-import')
  @HttpCode(200)
  @RequirePermission('crm:leads:transfer')
  async import(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: importLeadsSchema }) body: ImportLeads,
  ): Promise<ImportReport> {
    return { results: await this.leadImport.import({ crmId: access.organization.id, actorId, ...body }) }
  }
}

export { IntegrationsController }
