import {
  type ImportLeads as ImportLeadsBody,
  type ImportReport,
  importLeadsSchema,
  type IntakeEventPage,
  type IntakeEventQuery,
  intakeEventQuerySchema,
  type WebhookIntegration,
  type WebhookKey,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common'
import { ImportLeads } from '@/modules/intake/application/import-leads'
import type { IntakeEvent } from '@/modules/intake/domain/intake-event'
import { GetWebhookIntegration, ListIntakeEvents, RotateIntakeKey } from '@/modules/intake/application/manage-integration'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

const isoOrNull = (date: Date | null | undefined) => date?.toISOString() ?? null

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
@Controller('crms/:crmId')
export class IntegrationsController {
  constructor(
    private readonly getWebhookIntegration: GetWebhookIntegration,
    private readonly rotateIntakeKey: RotateIntakeKey,
    private readonly listIntakeEvents: ListIntakeEvents,
    private readonly importLeads: ImportLeads,
  ) {}

  @Get('integrations/webhook')
  @RequirePermission('crm:settings:manage')
  async webhook(@CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookIntegration> {
    const integration = await this.getWebhookIntegration.execute(access.organization.id)
    return {
      isConfigured: integration !== null,
      keyPrefix: integration?.keyPrefix ?? null,
      rotatedAt: isoOrNull(integration?.rotatedAt),
      lastReceivedAt: isoOrNull(integration?.lastReceivedAt),
    }
  }

  @Post('integrations/webhook/key')
  @RequirePermission('crm:settings:manage')
  async rotateKey(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<WebhookKey> {
    return this.rotateIntakeKey.execute(access.organization.id, actorId)
  }

  @Get('intake-events')
  @RequirePermission('crm:settings:manage')
  async events(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: intakeEventQuerySchema }) query: IntakeEventQuery,
  ): Promise<IntakeEventPage> {
    const { items, total } = await this.listIntakeEvents.execute(access.organization.id, query)
    return { items: items.map(toEventResponse), page: query.page, pageSize: query.pageSize, total }
  }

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
