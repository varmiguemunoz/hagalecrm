import { type LeadListQuery, leadListQuerySchema } from '@hagalecrm/shared'
import { Controller, Get, Header, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { ExportLeads } from '@/modules/leads/application/export-leads'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { toLeadsCsv } from './leads-csv'

@CrmRoute()
@ApiTags('Leads')
@Controller('crms/:crmId')
export class LeadsExportController {
  constructor(private readonly exportLeads: ExportLeads) {}

  @ApiContract({ summary: 'Download the leads as a CSV file', description: 'Takes the same filters as the lead list.' })
  @Get('leads-export')
  @RequirePermission('crm:leads:transfer')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="leads.csv"')
  async export(@CurrentCrmAccess() access: CrmRequestAccess, @Query({ schema: leadListQuerySchema }) query: LeadListQuery) {
    const filter = {
      search: query.search,
      stageId: query.stageId,
      ownerId: query.ownerId,
      status: query.status,
      source: query.source,
      campaign: query.campaign,
    }
    return toLeadsCsv(await this.exportLeads.execute(access.organization.id, filter))
  }
}
