import { describe, expect, it } from 'vitest'
import { AgenciesService } from '@/modules/workspaces/services/agencies.service'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import {
  InMemoryCrmAgreementRepository,
  InMemoryMembershipRepository,
  InMemoryOrganizationRepository,
} from '@test/support/in-memory-organizations'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const auditLog = new InMemoryAuditLog()

  return {
    memberships,
    auditLog,
    agencies: new AgenciesService(organizations, memberships, auditLog, immediateUnitOfWork),
    crms: new CrmsService(organizations, memberships, new InMemoryCrmAgreementRepository(), auditLog, immediateUnitOfWork),
  }
}

describe('CreateAgency', () => {
  it('creates the agency with the user as owner', async () => {
    const { agencies, memberships, auditLog } = setUp()

    const agency = await agencies.create({ userId: 'ana', name: 'Agencia Faro' })

    expect(agency).toMatchObject({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
    expect(await memberships.listByUser('ana')).toEqual([{ userId: 'ana', organizationId: agency.id, role: 'owner' }])
    expect(auditLog.entries).toEqual([expect.objectContaining({ action: 'agency.created', actorId: 'ana', entityId: agency.id })])
  })

  it('refuses a user who already belongs to a workspace', async () => {
    const { agencies } = setUp()
    await agencies.create({ userId: 'ana', name: 'Agencia Faro' })

    await expect(agencies.create({ userId: 'ana', name: 'Otra agencia' })).rejects.toMatchObject({ code: 'CONFLICT' })
  })
})

describe('CreateStandaloneCrm', () => {
  it('creates a CRM without agency with the user as admin', async () => {
    const { crms, memberships } = setUp()

    const crm = await crms.createStandalone({ userId: 'luis', name: 'Panadería La Espiga', crmType: 'in_person_products' })

    expect(crm).toMatchObject({ type: 'crm', parentAgencyId: null, crmType: 'in_person_products' })
    expect(await memberships.listByUser('luis')).toEqual([{ userId: 'luis', organizationId: crm.id, role: 'admin' }])
  })

  it('refuses a user who already belongs to a workspace', async () => {
    const { agencies, crms } = setUp()
    await agencies.create({ userId: 'ana', name: 'Agencia Faro' })

    await expect(crms.createStandalone({ userId: 'ana', name: 'Mi CRM', crmType: 'generic' })).rejects.toMatchObject({ code: 'CONFLICT' })
  })
})

describe('ConvertCrmToAgency', () => {
  it('refuses a CRM that already belongs to an agency', async () => {
    const organizations = new InMemoryOrganizationRepository()
    const memberships = new InMemoryMembershipRepository()
    const agencies = new AgenciesService(organizations, memberships, new InMemoryAuditLog(), immediateUnitOfWork)
    const crm = await organizations.create({ type: 'crm', name: 'Clínica', status: 'active', parentAgencyId: 'agency_1' })

    await expect(agencies.convertCrm({ userId: 'carl', crm, agencyName: 'Mía' })).rejects.toMatchObject({
      details: { reason: 'crm_has_agency' },
    })
  })

  it('moves a standalone CRM under the new agency', async () => {
    const organizations = new InMemoryOrganizationRepository()
    const memberships = new InMemoryMembershipRepository()
    const agencies = new AgenciesService(organizations, memberships, new InMemoryAuditLog(), immediateUnitOfWork)
    const crm = await organizations.create({ type: 'crm', name: 'Panadería', status: 'active', parentAgencyId: null })

    const agency = await agencies.convertCrm({ userId: 'luis', crm, agencyName: 'Espiga' })

    expect((await organizations.findById(crm.id))?.parentAgencyId).toBe(agency.id)
    expect(await memberships.listByUser('luis')).toEqual([{ userId: 'luis', organizationId: agency.id, role: 'owner' }])
  })
})
