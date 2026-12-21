import { type LeadListQuery, leadListQuerySchema } from '@hagalecrm/shared'
import { Controller, Get, Header, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { LeadsExportService } from '@/modules/leads/services/leads-export.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { toLeadsCsv } from '@/modules/leads/helpers/leads-csv.helper'

@CrmRoute()
@ApiTags('Leads')
@Controller('crms/:crmId')
class LeadsExportController {
  constructor(private readonly leadsExport: LeadsExportService) {}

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
    return toLeadsCsv(await this.leadsExport.export(access.organization.id, filter))
  }
}

export { LeadsExportController }
