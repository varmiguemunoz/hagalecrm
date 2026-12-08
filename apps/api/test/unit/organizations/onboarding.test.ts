import { describe, expect, it } from 'vitest'
import { ConvertCrmToAgency } from '@/modules/organizations/application/convert-crm-to-agency'
import { CreateAgency } from '@/modules/organizations/application/create-agency'
import { CreateStandaloneCrm } from '@/modules/organizations/application/create-standalone-crm'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { InMemoryMembershipRepository, InMemoryOrganizationRepository } from '@test/support/in-memory-organizations'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const auditLog = new InMemoryAuditLog()

  return {
    memberships,
    auditLog,
    createAgency: new CreateAgency(organizations, memberships, auditLog, immediateUnitOfWork),
    createStandaloneCrm: new CreateStandaloneCrm(organizations, memberships, auditLog, immediateUnitOfWork),
  }
}

describe('CreateAgency', () => {
  it('creates the agency with the user as owner', async () => {
    const { createAgency, memberships, auditLog } = setUp()

    const agency = await createAgency.execute({ userId: 'ana', name: 'Agencia Faro' })

    expect(agency).toMatchObject({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
    expect(await memberships.listByUser('ana')).toEqual([{ userId: 'ana', organizationId: agency.id, role: 'owner' }])
    expect(auditLog.entries).toEqual([expect.objectContaining({ action: 'agency.created', actorId: 'ana', entityId: agency.id })])
  })

  it('refuses a user who already belongs to a workspace', async () => {
    const { createAgency } = setUp()
    await createAgency.execute({ userId: 'ana', name: 'Agencia Faro' })

    await expect(createAgency.execute({ userId: 'ana', name: 'Otra agencia' })).rejects.toMatchObject({ code: 'CONFLICT' })
  })
})

describe('CreateStandaloneCrm', () => {
  it('creates a CRM without agency with the user as admin', async () => {
    const { createStandaloneCrm, memberships } = setUp()

    const crm = await createStandaloneCrm.execute({ userId: 'luis', name: 'Panadería La Espiga' })

    expect(crm).toMatchObject({ type: 'crm', parentAgencyId: null })
    expect(await memberships.listByUser('luis')).toEqual([{ userId: 'luis', organizationId: crm.id, role: 'admin' }])
  })

  it('refuses a user who already belongs to a workspace', async () => {
    const { createAgency, createStandaloneCrm } = setUp()
    await createAgency.execute({ userId: 'ana', name: 'Agencia Faro' })

    await expect(createStandaloneCrm.execute({ userId: 'ana', name: 'Mi CRM' })).rejects.toMatchObject({ code: 'CONFLICT' })
  })
})

describe('ConvertCrmToAgency', () => {
  it('refuses a CRM that already belongs to an agency', async () => {
    const organizations = new InMemoryOrganizationRepository()
    const memberships = new InMemoryMembershipRepository()
    const convert = new ConvertCrmToAgency(organizations, memberships, new InMemoryAuditLog(), immediateUnitOfWork)
    const crm = await organizations.create({ type: 'crm', name: 'Clínica', status: 'active', parentAgencyId: 'agency_1' })

    await expect(convert.execute({ userId: 'carl', crm, agencyName: 'Mía' })).rejects.toMatchObject({
      details: { reason: 'crm_has_agency' },
    })
  })

  it('moves a standalone CRM under the new agency', async () => {
    const organizations = new InMemoryOrganizationRepository()
    const memberships = new InMemoryMembershipRepository()
    const convert = new ConvertCrmToAgency(organizations, memberships, new InMemoryAuditLog(), immediateUnitOfWork)
    const crm = await organizations.create({ type: 'crm', name: 'Panadería', status: 'active', parentAgencyId: null })

    const agency = await convert.execute({ userId: 'luis', crm, agencyName: 'Espiga' })

    expect((await organizations.findById(crm.id))?.parentAgencyId).toBe(agency.id)
    expect(await memberships.listByUser('luis')).toEqual([{ userId: 'luis', organizationId: agency.id, role: 'owner' }])
  })
})
