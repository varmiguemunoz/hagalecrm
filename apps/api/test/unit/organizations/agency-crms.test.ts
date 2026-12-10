import { describe, expect, it } from 'vitest'
import { CreateAgencyCrm } from '@/modules/organizations/application/create-agency-crm'
import { FindAgencyCrm } from '@/modules/organizations/application/find-agency-crm'
import { ListAgencyCrms } from '@/modules/organizations/application/list-agency-crms'
import { SaveCrmAgreement } from '@/modules/organizations/application/save-crm-agreement'
import { UpdateAgencyCrm } from '@/modules/organizations/application/update-agency-crm'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { InMemoryCrmAgreementRepository, InMemoryOrganizationRepository } from '@test/support/in-memory-organizations'
import { sampleAgreement } from '@test/support/sample-agreement'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const agreements = new InMemoryCrmAgreementRepository()
  const auditLog = new InMemoryAuditLog()
  const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
  const otherAgency = await organizations.create({ type: 'agency', name: 'Otra', status: 'active', parentAgencyId: null })

  return {
    agency,
    otherAgency,
    auditLog,
    createAgencyCrm: new CreateAgencyCrm(organizations, agreements, auditLog, immediateUnitOfWork),
    findAgencyCrm: new FindAgencyCrm(organizations, agreements),
    listAgencyCrms: new ListAgencyCrms(organizations, agreements),
    updateAgencyCrm: new UpdateAgencyCrm(organizations, auditLog, immediateUnitOfWork),
    saveCrmAgreement: new SaveCrmAgreement(organizations, agreements, auditLog, immediateUnitOfWork),
  }
}

describe('CreateAgencyCrm', () => {
  it('creates a client CRM under the agency with its agreement', async () => {
    const { createAgencyCrm, agency, auditLog } = await setUp()

    const { crm, agreement } = await createAgencyCrm.execute({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica Sonrisa',
      agreement: sampleAgreement(),
    })

    expect(crm).toMatchObject({ type: 'crm', parentAgencyId: agency.id, status: 'active' })
    expect(agreement).toMatchObject({ crmId: crm.id, guaranteedLeadsPerMonth: 25 })
    expect(auditLog.entries[0]).toMatchObject({ organizationId: agency.id, action: 'agency.crm_created', entityId: crm.id })
  })

  it('creates a CRM without agreement', async () => {
    const { createAgencyCrm, agency } = await setUp()

    const { agreement } = await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica Sonrisa', agreement: null })

    expect(agreement).toBeNull()
  })

  it('rejects an estimate whose maximum is below its minimum', async () => {
    const { createAgencyCrm, agency } = await setUp()
    const agreement = sampleAgreement({ estimatedLeadsMin: 40, estimatedLeadsMax: 20 })

    await expect(createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', agreement })).rejects.toMatchObject({
      code: 'INVALID',
    })
  })
})

describe('Managing a client CRM', () => {
  it('lists the CRMs of the agency with their agreements', async () => {
    const { createAgencyCrm, listAgencyCrms, agency } = await setUp()
    const { crm } = await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', agreement: sampleAgreement() })
    await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Taller', agreement: null })

    const { items, total } = await listAgencyCrms.execute(agency.id, { page: 1, pageSize: 20 })

    expect(total).toBe(2)
    expect(items.find((item) => item.crm.id === crm.id)?.agreement?.monthlyPriceCents).toBe(90_000)
    expect(items.find((item) => item.crm.name === 'Taller')?.agreement).toBeNull()
  })

  it('pauses a CRM of the agency', async () => {
    const { createAgencyCrm, updateAgencyCrm, agency } = await setUp()
    const { crm } = await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', agreement: null })

    const updated = await updateAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, crmId: crm.id, changes: { status: 'inactive' } })

    expect(updated.status).toBe('inactive')
  })

  it('saves a new agreement for a CRM of the agency', async () => {
    const { createAgencyCrm, saveCrmAgreement, findAgencyCrm, agency } = await setUp()
    const { crm } = await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', agreement: null })

    await saveCrmAgreement.execute({
      actorId: 'ana',
      agencyId: agency.id,
      crmId: crm.id,
      terms: sampleAgreement({ guaranteedLeadsPerMonth: 60 }),
    })

    expect((await findAgencyCrm.execute(agency.id, crm.id)).agreement?.guaranteedLeadsPerMonth).toBe(60)
  })

  it('forbids another agency from reading, changing or pricing the CRM', async () => {
    const { createAgencyCrm, findAgencyCrm, updateAgencyCrm, saveCrmAgreement, agency, otherAgency } = await setUp()
    const { crm } = await createAgencyCrm.execute({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', agreement: null })
    const intruder = { actorId: 'bob', agencyId: otherAgency.id, crmId: crm.id }

    await expect(findAgencyCrm.execute(otherAgency.id, crm.id)).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(updateAgencyCrm.execute({ ...intruder, changes: { name: 'Mía' } })).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(saveCrmAgreement.execute({ ...intruder, terms: sampleAgreement() })).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })

  it('treats the agency itself as an unknown CRM', async () => {
    const { findAgencyCrm, agency } = await setUp()

    await expect(findAgencyCrm.execute(agency.id, agency.id)).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})
