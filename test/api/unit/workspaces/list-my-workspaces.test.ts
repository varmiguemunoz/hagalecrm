import { describe, expect, it } from 'vitest'
import { MyWorkspacesService } from '@/modules/workspaces/services/my-workspaces.service'
import {
  InMemoryLastContextRepository,
  InMemoryMembershipRepository,
  InMemoryOrganizationRepository,
} from '@test/support/in-memory-organizations'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const lastContexts = new InMemoryLastContextRepository()
  const agency = await organizations.create({ type: 'agency', name: 'Agency A', status: 'active', parentAgencyId: null })
  const otherCrm = await organizations.create({ type: 'crm', name: 'Other CRM', status: 'active', parentAgencyId: null })
  await memberships.save({ userId: 'user_1', organizationId: agency.id, role: 'owner' })

  return {
    listMyWorkspaces: new MyWorkspacesService(organizations, memberships, lastContexts, immediateUnitOfWork),
    lastContexts,
    agency,
    otherCrm,
  }
}

describe('MyWorkspacesService.list', () => {
  it('returns each membership with its organization', async () => {
    const { listMyWorkspaces, agency } = await setUp()

    const { memberships } = await listMyWorkspaces.list('user_1')

    expect(memberships).toEqual([{ organization: agency, role: 'owner' }])
  })

  it('returns the last context while the user can still open it', async () => {
    const { listMyWorkspaces, lastContexts, agency } = await setUp()
    await lastContexts.save('user_1', { kind: 'agency', id: agency.id })

    const { lastContext } = await listMyWorkspaces.list('user_1')

    expect(lastContext).toEqual({ kind: 'agency', id: agency.id })
  })

  it('drops a last context the user can no longer open', async () => {
    const { listMyWorkspaces, lastContexts, otherCrm } = await setUp()
    await lastContexts.save('user_1', { kind: 'crm', id: otherCrm.id })

    const { lastContext } = await listMyWorkspaces.list('user_1')

    expect(lastContext).toBeNull()
  })
})
