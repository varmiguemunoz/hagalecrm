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
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

const repositories = [COMPANY_REPOSITORY, CONTACT_REPOSITORY, DIRECTORY_LEADS]

@Module({
  imports: [DirectoryPersistenceModule, LeadsModule, OrganizationsModule],
  controllers: [DirectoryController],
  providers: [
    { provide: DIRECTORY_LEADS, inject: [LEAD_REPOSITORY], useFactory: (leads: LeadRepository) => new RepositoryDirectoryLeads(leads) },
    {
      provide: ManageCompanies,
      inject: [...repositories, UNIT_OF_WORK],
      useFactory: (companies: CompanyRepository, contacts: ContactRepository, leads: DirectoryLeads, unitOfWork: UnitOfWork) =>
        new ManageCompanies(companies, contacts, leads, unitOfWork),
    },
    {
      provide: ManageContacts,
      inject: [CONTACT_REPOSITORY, COMPANY_REPOSITORY, DIRECTORY_LEADS, UNIT_OF_WORK],
      useFactory: (contacts: ContactRepository, companies: CompanyRepository, leads: DirectoryLeads, unitOfWork: UnitOfWork) =>
        new ManageContacts(contacts, companies, leads, unitOfWork),
    },
    {
      provide: LinkLeadContact,
      inject: [CONTACT_REPOSITORY, COMPANY_REPOSITORY, DIRECTORY_LEADS, UNIT_OF_WORK],
      useFactory: (contacts: ContactRepository, companies: CompanyRepository, leads: DirectoryLeads, unitOfWork: UnitOfWork) =>
        new LinkLeadContact(contacts, companies, leads, unitOfWork),
    },
  ],
})
export class DirectoryModule {}
