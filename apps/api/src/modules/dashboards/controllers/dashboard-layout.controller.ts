import { type DashboardLayout, dashboardLayoutSchema, type SaveDashboardLayout, saveDashboardLayoutSchema } from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toDashboardLayout } from '@/modules/dashboards/responses/dashboard-layout.response'
import { DashboardLayoutService } from '@/modules/dashboards/services/dashboard-layout.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'

@CrmRoute()
@ApiTags('Dashboards')
@Controller('crms/:crmId/dashboard-layout')
class DashboardLayoutController {
  constructor(private readonly layouts: DashboardLayoutService) {}

  @ApiContract({ summary: 'Get the blocks of the CRM dashboard', response: dashboardLayoutSchema })
  @Get()
  @RequirePermission('crm:read')
  async layout(@CurrentCrmAccess() access: CrmRequestAccess): Promise<DashboardLayout> {
    return toDashboardLayout(await this.layouts.get(access.organization), access.role)
  }

  @ApiContract({ summary: 'Save the blocks of the CRM dashboard', response: dashboardLayoutSchema })
  @Put()
  @RequirePermission('crm:dashboard:manage')
  async save(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: saveDashboardLayoutSchema }) body: SaveDashboardLayout,
  ): Promise<DashboardLayout> {
    const layout = await this.layouts.save({ actorId, role: access.role, crm: access.organization, blocks: body.blocks })
    return toDashboardLayout(layout, access.role)
  }

  @ApiContract({ summary: 'Go back to the dashboard template of the CRM type', response: dashboardLayoutSchema })
  @Delete()
  @RequirePermission('crm:dashboard:manage')
  async reset(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<DashboardLayout> {
    return toDashboardLayout(await this.layouts.reset({ actorId, crm: access.organization }), access.role)
  }
}

export { DashboardLayoutController }
