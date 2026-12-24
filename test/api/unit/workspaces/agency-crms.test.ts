import { describe, expect, it } from 'vitest'
import { CrmAgreementsService } from '@/modules/workspaces/services/crm-agreements.service'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import {
  InMemoryCrmAgreementRepository,
  InMemoryMembershipRepository,
  InMemoryOrganizationRepository,
} from '@test/support/in-memory-organizations'
import { sampleAgreement } from '@test/support/sample-agreement'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const agreements = new InMemoryCrmAgreementRepository()
  const auditLog = new InMemoryAuditLog()
  const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
  const otherAgency = await organizations.create({ type: 'agency', name: 'Otra', status: 'active', parentAgencyId: null })

  return {
    agency,
    otherAgency,
    auditLog,
    crms: new CrmsService(organizations, memberships, agreements, auditLog, immediateUnitOfWork),
    agreementsService: new CrmAgreementsService(organizations, agreements, auditLog, immediateUnitOfWork),
  }
}

describe('ChangeCrmType', () => {
  it('changes the business type of a CRM and records it', async () => {
    const { crms, agency, auditLog } = await setUp()
    const { crm } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica',
      crmType: 'lead_generation',
      agreement: null,
    })

    const updated = await crms.changeType({ actorId: 'ana', crm, crmType: 'courses' })

    expect(updated.crmType).toBe('courses')
    expect(auditLog.entries.at(-1)).toMatchObject({
      organizationId: crm.id,
      action: 'crm.type_changed',
      changes: { from: 'lead_generation', to: 'courses' },
    })
  })
})

describe('CreateAgencyCrm', () => {
  it('creates a client CRM under the agency with its agreement', async () => {
    const { crms, agency, auditLog } = await setUp()

    const { crm, agreement } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica Sonrisa',
      crmType: 'services',
      agreement: sampleAgreement(),
    })

    expect(crm).toMatchObject({ type: 'crm', parentAgencyId: agency.id, status: 'active', crmType: 'services' })
    expect(agreement).toMatchObject({ crmId: crm.id, guaranteedLeadsPerMonth: 25 })
    expect(auditLog.entries[0]).toMatchObject({ organizationId: agency.id, action: 'agency.crm_created', entityId: crm.id })
  })

  it('creates a CRM without agreement', async () => {
    const { crms, agency } = await setUp()

    const { agreement } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica Sonrisa',
      crmType: 'lead_generation',
      agreement: null,
    })

    expect(agreement).toBeNull()
  })

  it('rejects an estimate whose maximum is below its minimum', async () => {
    const { crms, agency } = await setUp()
    const agreement = sampleAgreement({ estimatedLeadsMin: 40, estimatedLeadsMax: 20 })

    await expect(
      crms.createForAgency({ actorId: 'ana', agencyId: agency.id, name: 'Clínica', crmType: 'lead_generation', agreement }),
    ).rejects.toMatchObject({
      code: 'INVALID',
    })
  })
})

describe('Managing a client CRM', () => {
  it('lists the CRMs of the agency with their agreements', async () => {
    const { crms, agency } = await setUp()
    const { crm } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica',
      crmType: 'lead_generation',
      agreement: sampleAgreement(),
    })
    await crms.createForAgency({ actorId: 'ana', agencyId: agency.id, name: 'Taller', crmType: 'lead_generation', agreement: null })

    const { items, total } = await crms.listForAgency(agency.id, { page: 1, pageSize: 20 })

    expect(total).toBe(2)
    expect(items.find((item) => item.crm.id === crm.id)?.agreement?.monthlyPriceCents).toBe(90_000)
    expect(items.find((item) => item.crm.name === 'Taller')?.agreement).toBeNull()
  })

  it('pauses a CRM of the agency', async () => {
    const { crms, agency } = await setUp()
    const { crm } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica',
      crmType: 'lead_generation',
      agreement: null,
    })

    const updated = await crms.updateForAgency({ actorId: 'ana', agencyId: agency.id, crmId: crm.id, changes: { status: 'inactive' } })

    expect(updated.status).toBe('inactive')
  })

  it('saves a new agreement for a CRM of the agency', async () => {
    const { crms, agreementsService, agency } = await setUp()
    const { crm } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica',
      crmType: 'lead_generation',
      agreement: null,
    })

    await agreementsService.save({
      actorId: 'ana',
      agencyId: agency.id,
      crmId: crm.id,
      terms: sampleAgreement({ guaranteedLeadsPerMonth: 60 }),
    })

    expect((await crms.findForAgency(agency.id, crm.id)).agreement?.guaranteedLeadsPerMonth).toBe(60)
  })

  it('forbids another agency from reading, changing or pricing the CRM', async () => {
    const { crms, agreementsService, agency, otherAgency } = await setUp()
    const { crm } = await crms.createForAgency({
      actorId: 'ana',
      agencyId: agency.id,
      name: 'Clínica',
      crmType: 'lead_generation',
      agreement: null,
    })
    const intruder = { actorId: 'bob', agencyId: otherAgency.id, crmId: crm.id }

    await expect(crms.findForAgency(otherAgency.id, crm.id)).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(crms.updateForAgency({ ...intruder, changes: { name: 'Mía' } })).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(agreementsService.save({ ...intruder, terms: sampleAgreement() })).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })

  it('treats the agency itself as an unknown CRM', async () => {
    const { crms, agency } = await setUp()

    await expect(crms.findForAgency(agency.id, agency.id)).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})
