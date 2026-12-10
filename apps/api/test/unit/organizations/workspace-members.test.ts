import { describe, expect, it } from 'vitest'
import { defaultRecipientIds } from '@/modules/notifications/domain/default-recipients'
import { membersWithAccess } from '@/modules/organizations/domain/workspace-members'
import { MembershipWorkspaceMembers } from '@/modules/organizations/infrastructure/membership-workspace.members'
import { InMemoryMembershipRepository, InMemoryOrganizationRepository } from '@test/support/in-memory-organizations'

const since = new Date('2026-12-01T00:00:00.000Z')
const member = (userId: string, role: 'owner' | 'agency_admin' | 'admin' | 'seller') => ({
  userId,
  organizationId: 'org',
  role,
  joinedAt: since,
})

describe('membersWithAccess', () => {
  it('adds the owner and admins of the agency to the people of a client CRM', () => {
    const members = membersWithAccess(
      [member('carl', 'admin'), member('ana', 'seller')],
      [member('ana', 'owner'), member('amy', 'agency_admin')],
    )

    expect(members.map(({ userId, role, source }) => [userId, role, source])).toEqual([
      ['ana', 'owner', 'agency'],
      ['amy', 'agency_admin', 'agency'],
      ['carl', 'admin', 'direct'],
    ])
  })
})

describe('defaultRecipientIds', () => {
  it('notifies the admins of the CRM, or the agency while the CRM has none', () => {
    const withAdmin = membersWithAccess([member('carl', 'admin'), member('sam', 'seller')], [member('ana', 'owner')])
    const withoutAdmin = membersWithAccess([member('sam', 'seller')], [member('ana', 'owner'), member('amy', 'agency_admin')])

    expect(defaultRecipientIds(withAdmin)).toEqual(['carl'])
    expect(defaultRecipientIds(withoutAdmin)).toEqual(['ana', 'amy'])
  })
})

describe('MembershipWorkspaceMembers', () => {
  it('reads the agency of a client CRM and nothing else for a CRM of its own', async () => {
    const organizations = new InMemoryOrganizationRepository()
    const memberships = new InMemoryMembershipRepository()
    const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
    const clientCrm = await organizations.create({ type: 'crm', name: 'Clínica', status: 'active', parentAgencyId: agency.id })
    const ownCrm = await organizations.create({ type: 'crm', name: 'Panadería', status: 'active', parentAgencyId: null })
    await memberships.save({ userId: 'ana', organizationId: agency.id, role: 'owner' })
    await memberships.save({ userId: 'luis', organizationId: ownCrm.id, role: 'admin' })
    const members = new MembershipWorkspaceMembers(organizations, memberships)

    expect((await members.list(clientCrm.id)).map((item) => item.userId)).toEqual(['ana'])
    expect((await members.list(ownCrm.id)).map((item) => item.userId)).toEqual(['luis'])
  })
})
