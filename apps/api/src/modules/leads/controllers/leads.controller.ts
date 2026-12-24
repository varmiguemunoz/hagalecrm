import {
  type CreateLead,
  createLeadSchema,
  type CrmPeople,
  type DiscardLead,
  discardLeadSchema,
  type Lead,
  leadSchema,
  type LeadListQuery,
  leadListQuerySchema,
  type LeadPage,
  leadPageSchema,
  type UpdateLead,
  updateLeadSchema,
  crmPeopleSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { CrmPeopleService } from '@/modules/leads/services/crm-people.service'
import { LeadStatusService } from '@/modules/leads/services/lead-status.service'
import { LeadsService } from '@/modules/leads/services/leads.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toLeadResponse } from '@/modules/leads/responses/lead.response'

@CrmRoute()
@RequirePermission('crm:read')
@ApiTags('Leads')
@Controller('crms/:crmId')
class LeadsController {
  constructor(
    private readonly leads: LeadsService,
    private readonly leadStatus: LeadStatusService,
    private readonly people: CrmPeopleService,
  ) {}

  @ApiContract({ summary: 'List the leads of a CRM', response: leadPageSchema })
  @Get('leads')
  async list(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: leadListQuerySchema }) query: LeadListQuery,
  ): Promise<LeadPage> {
    const { items, total } = await this.leads.list(access.organization.id, query)
    return { items: items.map(toLeadResponse), page: query.page, pageSize: query.pageSize, total }
  }

  @ApiContract({ summary: 'Create a lead', response: leadSchema })
  @Post('leads')
  async create(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: createLeadSchema }) { stageId, ...fields }: CreateLead,
  ): Promise<Lead> {
    return toLeadResponse(await this.leads.create({ crmId: access.organization.id, actorId, origin: 'manual', fields, stageId }))
  }

  @ApiContract({ summary: 'Get a lead', response: leadSchema })
  @Get('leads/:leadId')
  async detail(@CurrentCrmAccess() access: CrmRequestAccess, @Param('leadId') leadId: string): Promise<Lead> {
    return toLeadResponse(await this.leads.get(access.organization.id, leadId))
  }

  @ApiContract({ summary: 'Update a lead', response: leadSchema })
  @Patch('leads/:leadId')
  async update(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: updateLeadSchema }) changes: UpdateLead,
  ): Promise<Lead> {
    return toLeadResponse(await this.leads.update({ crmId: access.organization.id, leadId, actorId, changes }))
  }

  @ApiContract({ summary: 'Discard a lead', response: leadSchema })
  @Post('leads/:leadId/discard')
  @HttpCode(200)
  async discard(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: discardLeadSchema }) body: DiscardLead,
  ): Promise<Lead> {
    return toLeadResponse(await this.leadStatus.discard({ crmId: access.organization.id, leadId, actorId, ...body }))
  }

  @ApiContract({ summary: 'Restore a discarded lead', response: leadSchema })
  @Post('leads/:leadId/restore')
  @HttpCode(200)
  async restore(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
  ): Promise<Lead> {
    return toLeadResponse(await this.leadStatus.restore({ crmId: access.organization.id, leadId, actorId }))
  }

  @ApiContract({ summary: 'Delete a lead for good', description: 'Only discarded leads can be deleted.' })
  @Delete('leads/:leadId')
  @HttpCode(204)
  @RequirePermission('crm:leads:delete')
  async remove(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess, @Param('leadId') leadId: string) {
    await this.leadStatus.delete({ crmId: access.organization.id, leadId, actorId })
  }

  @ApiContract({ summary: 'List the people who can own leads in a CRM', response: crmPeopleSchema })
  @Get('people')
  async crmPeople(@CurrentCrmAccess() access: CrmRequestAccess): Promise<CrmPeople> {
    return { people: await this.people.list(access.organization.id) }
  }
}

export { LeadsController }
