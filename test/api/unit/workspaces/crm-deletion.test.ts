import { describe, expect, it } from 'vitest'
import { CrmDeletionService } from '@/modules/workspaces/services/crm-deletion.service'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import {
  InMemoryCrmAgreementRepository,
  InMemoryMembershipRepository,
  InMemoryOrganizationRepository,
} from '@test/support/in-memory-organizations'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'
import { sampleAgreement } from '@test/support/sample-agreement'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const agreements = new InMemoryCrmAgreementRepository()
  const outbox = new InMemoryOutbox()
  const auditLog = new InMemoryAuditLog()
  const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
  const clientCrm = await organizations.create({ type: 'crm', name: 'Clínica Sonrisa', status: 'active', parentAgencyId: agency.id })
  const workshop = await organizations.create({ type: 'crm', name: 'Taller Ruiz', status: 'active', parentAgencyId: null })
  await memberships.save({ userId: 'ana', organizationId: agency.id, role: 'owner' })
  await memberships.save({ userId: 'carla', organizationId: clientCrm.id, role: 'admin' })
  await memberships.save({ userId: 'tom', organizationId: workshop.id, role: 'admin' })
  await memberships.save({ userId: 'sol', organizationId: workshop.id, role: 'seller' })
  await agreements.save(clientCrm.id, sampleAgreement())

  return {
    organizations,
    memberships,
    agreements,
    outbox,
    auditLog,
    agency,
    clientCrm,
    workshop,
    crmDeletion: new CrmDeletionService(organizations, memberships, agreements, outbox, auditLog, immediateUnitOfWork),
  }
}

describe('Deleting a CRM', () => {
  it('removes the CRM and its team access, keeps who did it and tells the other modules', async () => {
    const { crmDeletion, organizations, memberships, outbox, auditLog, workshop } = await setUp()

    await crmDeletion.delete({ actorId: 'tom', crm: workshop })

    expect(await organizations.findById(workshop.id)).toBeNull()
    expect(await memberships.listByOrganization(workshop.id)).toEqual([])
    expect(outbox.events.map(({ type, payload }) => ({ type, payload }))).toEqual([
      { type: 'crm.deleted', payload: { crmId: workshop.id } },
    ])
    expect(auditLog.entries).toMatchObject([{ action: 'crm.deleted', actorId: 'tom', organizationId: workshop.id }])
  })

  it('lets the agency delete its client CRM with the agreement, and keeps the entry in the agency log', async () => {
    const { crmDeletion, agreements, auditLog, agency, clientCrm } = await setUp()

    await crmDeletion.delete({ actorId: 'ana', crm: clientCrm })

    expect(await agreements.findByCrm(clientCrm.id)).toBeNull()
    expect(auditLog.entries).toMatchObject([{ action: 'crm.deleted', organizationId: agency.id }])
  })

  it('never lets the client admin delete a CRM of an agency', async () => {
    const { crmDeletion, organizations, outbox, clientCrm } = await setUp()

    await expect(crmDeletion.delete({ actorId: 'carla', crm: clientCrm })).rejects.toMatchObject({
      code: 'FORBIDDEN',
      details: { reason: 'agency_only' },
    })
    expect(await organizations.findById(clientCrm.id)).not.toBeNull()
    expect(outbox.events).toEqual([])
  })

  it('keeps the other CRMs and their people', async () => {
    const { crmDeletion, organizations, memberships, clientCrm, workshop } = await setUp()

    await crmDeletion.delete({ actorId: 'tom', crm: workshop })

    expect(await organizations.findById(clientCrm.id)).not.toBeNull()
    expect(await memberships.listByUser('carla')).toHaveLength(1)
  })
})
