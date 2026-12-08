import {
  type ImportLeads as ImportLeadsBody,
  type ImportReport,
  importLeadsSchema,
  type IntakeEventPage,
  type IntakeEventQuery,
  intakeEventQuerySchema,
  type WebhookIntegration,
  type WebhookKey,
  type WebhookSettings,
  webhookSettingsSchema,
  importReportSchema,
  intakeEventPageSchema,
  webhookIntegrationSchema,
  webhookKeySchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Post, Put, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { ImportLeads } from '@/modules/intake/application/import-leads'
import type { IntakeEvent } from '@/modules/intake/domain/intake-event'
import {
  GetWebhookIntegration,
  ListIntakeEvents,
  RotateIntakeKey,
  SaveWebhookSettings,
} from '@/modules/intake/application/manage-integration'
import { EMPTY_WEBHOOK_SETTINGS, type WebhookIntegration as Integration } from '@/modules/intake/domain/integration'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

const isoOrNull = (date: Date | null | undefined) => date?.toISOString() ?? null

function toWebhookResponse(integration: Integration | null): WebhookIntegration {
  return {
    isConfigured: integration !== null,
    settings: integration?.settings ?? EMPTY_WEBHOOK_SETTINGS,
    keyPrefix: integration?.keyPrefix ?? null,
    rotatedAt: isoOrNull(integration?.rotatedAt),
    lastReceivedAt: isoOrNull(integration?.lastReceivedAt),
  }
}

function toEventResponse(event: IntakeEvent) {
  return {
    id: event.id,
    status: event.status,
    leadId: event.leadId,
    error: event.error,
    payload: event.payload,
    receivedAt: event.receivedAt.toISOString(),
  }
}

@CrmRoute()
@ApiTags('Lead capture')
@Controller('crms/:crmId')
export class IntegrationsController {
  constructor(
    private readonly getWebhookIntegration: GetWebhookIntegration,
    private readonly rotateIntakeKey: RotateIntakeKey,
    private readonly saveWebhookSettings: SaveWebhookSettings,
    private readonly listIntakeEvents: ListIntakeEvents,
    private readonly importLeads: ImportLeads,
  ) {}

  @ApiContract({ summary: 'Get the webhook of a CRM', response: webhookIntegrationSchema })
  @Get('integrations/webhook')
  @RequirePermission('crm:settings:manage')
  async webhook(@CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookIntegration> {
    return toWebhookResponse(await this.getWebhookIntegration.execute(access.organization.id))
  }

  @ApiContract({ summary: 'Save the webhook settings', response: webhookIntegrationSchema })
  @Put('integrations/webhook/settings')
  @RequirePermission('crm:settings:manage')
  async saveSettings(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: webhookSettingsSchema }) body: WebhookSettings,
  ): Promise<WebhookIntegration> {
    return toWebhookResponse(await this.saveWebhookSettings.execute(access.organization.id, actorId, body))
  }

  @ApiContract({
    summary: 'Create a new webhook key',
    description: 'The previous key stops working right away.',
    response: webhookKeySchema,
  })
  @Post('integrations/webhook/key')
  @RequirePermission('crm:settings:manage')
  async rotateKey(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookKey> {
    return this.rotateIntakeKey.execute(access.organization.id, actorId)
  }

  @ApiContract({ summary: 'List the latest webhook deliveries', response: intakeEventPageSchema })
  @Get('intake-events')
  @RequirePermission('crm:settings:manage')
  async events(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: intakeEventQuerySchema }) query: IntakeEventQuery,
  ): Promise<IntakeEventPage> {
    const { items, total } = await this.listIntakeEvents.execute(access.organization.id, query)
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
    @Body({ schema: importLeadsSchema }) body: ImportLeadsBody,
  ): Promise<ImportReport> {
    return { results: await this.importLeads.execute({ crmId: access.organization.id, actorId, ...body }) }
  }
}
