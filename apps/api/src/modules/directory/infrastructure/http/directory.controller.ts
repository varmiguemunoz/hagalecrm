import {
  type CompanyDetail,
  type CompanyFields,
  companyFieldsSchema,
  type CompanyPage,
  type Company as CompanyResponse,
  type ContactDetail,
  type ContactFields,
  contactFieldsSchema,
  type ContactPage,
  type Contact as ContactResponse,
  type DirectoryQuery,
  directoryQuerySchema,
  type LeadContactLink,
  type UpdateCompany,
  updateCompanySchema,
  type UpdateContact,
  updateContactSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common'
import { ManageCompanies } from '@/modules/directory/application/companies'
import { ManageContacts } from '@/modules/directory/application/contacts'
import { LinkLeadContact } from '@/modules/directory/application/link-lead-contact'
import { toLeadResponse } from '@/modules/leads/infrastructure/http/lead.presenter'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { toCompanyResponse, toContactResponse } from './directory.presenter'

@CrmRoute()
@RequirePermission('crm:read')
@Controller('crms/:crmId')
export class DirectoryController {
  constructor(
    private readonly companies: ManageCompanies,
    private readonly contacts: ManageContacts,
    private readonly linkLeadContact: LinkLeadContact,
  ) {}

  @Get('companies')
  async listCompanies(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: directoryQuerySchema }) query: DirectoryQuery,
  ): Promise<CompanyPage> {
    const { items, total } = await this.companies.list(access.organization.id, query)
    return { items: items.map(toCompanyResponse), page: query.page, pageSize: query.pageSize, total }
  }

  @Post('companies')
  async createCompany(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: companyFieldsSchema }) fields: CompanyFields,
  ): Promise<CompanyResponse> {
    return toCompanyResponse(await this.companies.create(access.organization.id, actorId, fields))
  }

  @Get('companies/:companyId')
  async companyDetail(@CurrentCrmAccess() access: CrmRequestAccess, @Param('companyId') companyId: string): Promise<CompanyDetail> {
    const crmId = access.organization.id
    const { company, contacts, leads } = await this.companies.detail(crmId, companyId)
    const contactViews = await this.contacts.withCompanyNames(crmId, contacts)
    return { company: toCompanyResponse(company), contacts: contactViews.map(toContactResponse), leads: leads.map(toLeadResponse) }
  }

  @Patch('companies/:companyId')
  async updateCompany(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('companyId') companyId: string,
    @Body({ schema: updateCompanySchema }) changes: UpdateCompany,
  ): Promise<CompanyResponse> {
    return toCompanyResponse(await this.companies.update(access.organization.id, companyId, changes))
  }

  @Delete('companies/:companyId')
  @HttpCode(204)
  @RequirePermission('crm:leads:delete')
  async deleteCompany(@CurrentCrmAccess() access: CrmRequestAccess, @Param('companyId') companyId: string) {
    await this.companies.delete(access.organization.id, companyId)
  }

  @Get('contacts')
  async listContacts(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: directoryQuerySchema }) query: DirectoryQuery,
  ): Promise<ContactPage> {
    const { items, total } = await this.contacts.list(access.organization.id, query)
    return { items: items.map(toContactResponse), page: query.page, pageSize: query.pageSize, total }
  }

  @Post('contacts')
  async createContact(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: contactFieldsSchema }) fields: ContactFields,
  ): Promise<ContactResponse> {
    return toContactResponse(await this.contacts.create(access.organization.id, actorId, fields))
  }

  @Get('contacts/:contactId')
  async contactDetail(@CurrentCrmAccess() access: CrmRequestAccess, @Param('contactId') contactId: string): Promise<ContactDetail> {
    const { contact, company, leads } = await this.contacts.detail(access.organization.id, contactId)
    return {
      contact: toContactResponse(contact),
      company: company ? toCompanyResponse(company) : null,
      leads: leads.map(toLeadResponse),
    }
  }

  @Patch('contacts/:contactId')
  async updateContact(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('contactId') contactId: string,
    @Body({ schema: updateContactSchema }) changes: UpdateContact,
  ): Promise<ContactResponse> {
    return toContactResponse(await this.contacts.update(access.organization.id, contactId, changes))
  }

  @Delete('contacts/:contactId')
  @HttpCode(204)
  @RequirePermission('crm:leads:delete')
  async deleteContact(@CurrentCrmAccess() access: CrmRequestAccess, @Param('contactId') contactId: string) {
    await this.contacts.delete(access.organization.id, contactId)
  }

  @Post('leads/:leadId/contact')
  @HttpCode(200)
  async linkContact(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
  ): Promise<LeadContactLink> {
    const { lead, contact } = await this.linkLeadContact.execute(access.organization.id, leadId, actorId)
    return { lead: toLeadResponse(lead), contact: toContactResponse(contact) }
  }
}
