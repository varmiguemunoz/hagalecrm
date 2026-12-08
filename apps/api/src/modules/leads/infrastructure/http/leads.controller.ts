import {
  type CreateLead as CreateLeadBody,
  createLeadSchema,
  type CrmPeople as CrmPeopleResponse,
  type DiscardLead as DiscardLeadBody,
  discardLeadSchema,
  type Lead,
  leadSchema,
  type LeadListQuery,
  leadListQuerySchema,
  type LeadPage,
  leadPageSchema,
  type UpdateLead as UpdateLeadBody,
  updateLeadSchema,
  crmPeopleSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { DeleteLead, DiscardLead, RestoreLead } from '@/modules/leads/application/discard-lead'
import { GetLead, ListLeads } from '@/modules/leads/application/lead-queries'
import { UpdateLead } from '@/modules/leads/application/update-lead'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/domain/crm-people'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { toLeadResponse } from './lead.presenter'

@CrmRoute()
@RequirePermission('crm:read')
@ApiTags('Leads')
@Controller('crms/:crmId')
export class LeadsController {
  constructor(
    private readonly createLead: CreateLead,
    private readonly updateLead: UpdateLead,
    private readonly getLead: GetLead,
    private readonly listLeads: ListLeads,
    private readonly discardLead: DiscardLead,
    private readonly restoreLead: RestoreLead,
    private readonly deleteLead: DeleteLead,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
  ) {}

  @ApiContract({ summary: 'List the leads of a CRM', response: leadPageSchema })
  @Get('leads')
  async list(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: leadListQuerySchema }) query: LeadListQuery,
  ): Promise<LeadPage> {
    const { items, total } = await this.listLeads.execute(access.organization.id, query)
    return { items: items.map(toLeadResponse), page: query.page, pageSize: query.pageSize, total }
  }

  @ApiContract({ summary: 'Create a lead', response: leadSchema })
  @Post('leads')
  async create(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: createLeadSchema }) fields: CreateLeadBody,
  ): Promise<Lead> {
    const links = { contactId: fields.contactId ?? null, companyId: fields.companyId ?? null }
    return toLeadResponse(
      await this.createLead.execute({ crmId: access.organization.id, actorId, origin: 'manual', fields: { ...fields, ...links } }),
    )
  }

  @ApiContract({ summary: 'Get a lead', response: leadSchema })
  @Get('leads/:leadId')
  async detail(@CurrentCrmAccess() access: CrmRequestAccess, @Param('leadId') leadId: string): Promise<Lead> {
    return toLeadResponse(await this.getLead.execute(access.organization.id, leadId))
  }

  @ApiContract({ summary: 'Update a lead', response: leadSchema })
  @Patch('leads/:leadId')
  async update(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: updateLeadSchema }) changes: UpdateLeadBody,
  ): Promise<Lead> {
    return toLeadResponse(await this.updateLead.execute({ crmId: access.organization.id, leadId, actorId, changes }))
  }

  @ApiContract({ summary: 'Discard a lead', response: leadSchema })
  @Post('leads/:leadId/discard')
  @HttpCode(200)
  async discard(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: discardLeadSchema }) body: DiscardLeadBody,
  ): Promise<Lead> {
    return toLeadResponse(await this.discardLead.execute({ crmId: access.organization.id, leadId, actorId, ...body }))
  }

  @ApiContract({ summary: 'Restore a discarded lead', response: leadSchema })
  @Post('leads/:leadId/restore')
  @HttpCode(200)
  async restore(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
  ): Promise<Lead> {
    return toLeadResponse(await this.restoreLead.execute(access.organization.id, leadId, actorId))
  }

  @ApiContract({ summary: 'Delete a lead for good' })
  @Delete('leads/:leadId')
  @HttpCode(204)
  @RequirePermission('crm:leads:delete')
  async remove(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess, @Param('leadId') leadId: string) {
    await this.deleteLead.execute(access.organization.id, leadId, actorId)
  }

  @ApiContract({ summary: 'List the people who can own leads in a CRM', response: crmPeopleSchema })
  @Get('people')
  async crmPeople(@CurrentCrmAccess() access: CrmRequestAccess): Promise<CrmPeopleResponse> {
    return { people: await this.people.list(access.organization.id) }
  }
}
