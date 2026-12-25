import {
  type MetaConversionsStatus,
  metaConversionsStatusSchema,
  type SaveMetaConversions,
  saveMetaConversionsSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { toStatusResponse } from '@/modules/conversions/responses/meta-conversions.response'
import { MetaConversionsSettingsService } from '@/modules/conversions/services/meta-conversions-settings.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'

@CrmRoute()
@RequirePermission('crm:settings:manage')
@ApiTags('Meta conversions')
@Controller('crms/:crmId/meta-conversions')
class MetaConversionsController {
  constructor(private readonly settings: MetaConversionsSettingsService) {}

  @ApiContract({ summary: 'Get the Meta conversions connection', response: metaConversionsStatusSchema })
  @Get()
  async status(@CurrentCrmAccess() access: CrmRequestAccess): Promise<MetaConversionsStatus> {
    return toStatusResponse(await this.settings.status(access.organization.id))
  }

  @ApiContract({
    summary: 'Connect a Meta pixel to send won leads',
    description: 'The access token is stored encrypted and never returned.',
    response: metaConversionsStatusSchema,
  })
  @Put()
  async save(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: saveMetaConversionsSchema }) body: SaveMetaConversions,
  ): Promise<MetaConversionsStatus> {
    return toStatusResponse(await this.settings.save(access.organization.id, actorId, body))
  }

  @ApiContract({ summary: 'Disconnect the Meta pixel', response: metaConversionsStatusSchema })
  @Delete()
  async disconnect(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<MetaConversionsStatus> {
    return toStatusResponse(await this.settings.disconnect(access.organization.id, actorId))
  }
}

export { MetaConversionsController }
