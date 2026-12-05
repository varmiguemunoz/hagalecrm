import { Module } from '@nestjs/common'
import { ManageCompanies } from '@/modules/directory/application/companies'
import { ManageContacts } from '@/modules/directory/application/contacts'
import { LinkLeadContact } from '@/modules/directory/application/link-lead-contact'
import {
  COMPANY_REPOSITORY,
  type CompanyRepository,
  CONTACT_REPOSITORY,
  type ContactRepository,
} from '@/modules/directory/domain/directory'
import { DIRECTORY_LEADS, type DirectoryLeads } from '@/modules/directory/domain/directory-leads'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/domain/lead.repository'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { DirectoryPersistenceModule } from './directory-persistence.module'
import { DirectoryController } from './http/directory.controller'
import { RepositoryDirectoryLeads } from './repository-directory.leads'

const repositories = [COMPANY_REPOSITORY, CONTACT_REPOSITORY, DIRECTORY_LEADS]

@Module({
  imports: [DirectoryPersistenceModule, LeadsModule, OrganizationsModule],
  controllers: [DirectoryController],
  providers: [
    { provide: DIRECTORY_LEADS, inject: [LEAD_REPOSITORY], useFactory: (leads: LeadRepository) => new RepositoryDirectoryLeads(leads) },
    {
      provide: ManageCompanies,
      inject: repositories,
      useFactory: (companies: CompanyRepository, contacts: ContactRepository, leads: DirectoryLeads) =>
        new ManageCompanies(companies, contacts, leads),
    },
    {
      provide: ManageContacts,
      inject: [CONTACT_REPOSITORY, COMPANY_REPOSITORY, DIRECTORY_LEADS],
      useFactory: (contacts: ContactRepository, companies: CompanyRepository, leads: DirectoryLeads) =>
        new ManageContacts(contacts, companies, leads),
    },
    {
      provide: LinkLeadContact,
      inject: [CONTACT_REPOSITORY, COMPANY_REPOSITORY, DIRECTORY_LEADS],
      useFactory: (contacts: ContactRepository, companies: CompanyRepository, leads: DirectoryLeads) =>
        new LinkLeadContact(contacts, companies, leads),
    },
  ],
})
export class DirectoryModule {}
