import { describe, expect, it } from 'vitest'
import { ManageCompanies } from '@/modules/directory/application/companies'
import { LinkLeadContact } from '@/modules/directory/application/link-lead-contact'
import { RepositoryDirectoryLeads } from '@/modules/directory/infrastructure/repository-directory.leads'
import { InMemoryCompanyRepository, InMemoryContactRepository } from '@test/support/in-memory-directory'
import { InMemoryLeadRepository, leadFields } from '@test/support/in-memory-leads'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const CRM = 'crm_1'

async function setUp() {
  const leads = new InMemoryLeadRepository()
  const contacts = new InMemoryContactRepository()
  const companies = new InMemoryCompanyRepository()
  const directoryLeads = new RepositoryDirectoryLeads(leads)
  const base = {
    crmId: CRM,
    origin: 'manual' as const,
    stageId: null,
    status: 'open' as const,
    discard: null,
    createdBy: 'sam',
    updatedBy: 'sam',
  }
  const milestones = { firstContactedAt: null, qualifiedAt: null, wonAt: null, lostAt: null }
  const lead = await leads.create({ ...base, ...leadFields({ company: 'Clínica Sonrisa', email: 'valentina@example.com' }), milestones })

  return {
    lead,
    leads,
    contacts,
    companies,
    linkLeadContact: new LinkLeadContact(contacts, companies, directoryLeads, immediateUnitOfWork),
    manageCompanies: new ManageCompanies(companies, contacts, directoryLeads, immediateUnitOfWork),
  }
}

describe('LinkLeadContact', () => {
  it('creates the contact and its company from the lead and links both', async () => {
    const { lead, linkLeadContact, companies } = await setUp()

    const { lead: linked, contact } = await linkLeadContact.execute(CRM, lead.id, 'sam')

    expect(contact).toMatchObject({ name: 'Valentina Rojas', email: 'valentina@example.com', companyName: 'Clínica Sonrisa' })
    expect(companies.items).toHaveLength(1)
    expect(linked).toMatchObject({ contactId: contact.id, companyId: companies.items[0]?.id })
  })

  it('reuses a contact with the same phone or email and a company with the same name', async () => {
    const { lead, linkLeadContact, contacts, companies } = await setUp()
    const company = await companies.create(CRM, 'sam', { name: 'clínica sonrisa', website: null, phone: null, city: null, notes: null })
    const existing = await contacts.create(CRM, 'sam', {
      name: 'Vale',
      email: null,
      phone: '3001234567',
      jobTitle: null,
      companyId: null,
      notes: null,
    })

    const { contact, lead: linked } = await linkLeadContact.execute(CRM, lead.id, 'sam')

    expect(contact.id).toBe(existing.id)
    expect(linked.companyId).toBe(company.id)
    expect(contacts.items).toHaveLength(1)
  })
})

describe('ManageCompanies', () => {
  it('unlinks its contacts and leads when a company is deleted', async () => {
    const { lead, linkLeadContact, manageCompanies, companies, contacts, leads } = await setUp()
    await linkLeadContact.execute(CRM, lead.id, 'sam')
    const companyId = companies.items[0]?.id ?? ''

    await manageCompanies.delete(CRM, companyId)

    expect(contacts.items[0]?.companyId).toBeNull()
    expect((await leads.findById(CRM, lead.id))?.companyId).toBeNull()
  })
})
